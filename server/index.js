import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import dotenv from 'dotenv';
import fs from 'node:fs';
import path from 'node:path';
import { CHAT_SYSTEM_PROMPT } from './chat-prompt.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.set('trust proxy', 1);
app.use(cors());
app.use(bodyParser.json({ limit: '10mb' }));

// Routes
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Server is running' });
});

// AI chat assistant (Qwen served through an OpenAI-compatible API)
// The prompt lives in chat-prompt.js so the website knowledge base is easy to update.
const chatRateBuckets = new Map();
const CHAT_RATE_WINDOW_MS = 10 * 60 * 1000;
const CHAT_RATE_LIMIT = 30;

const isChatRateLimited = (ip) => {
  const now = Date.now();
  const recent = (chatRateBuckets.get(ip) || []).filter((time) => now - time < CHAT_RATE_WINDOW_MS);

  if (recent.length >= CHAT_RATE_LIMIT) {
    chatRateBuckets.set(ip, recent);
    return true;
  }

  recent.push(now);
  chatRateBuckets.set(ip, recent);

  if (chatRateBuckets.size > 5000) {
    for (const [key, timestamps] of chatRateBuckets) {
      if (!timestamps.some((time) => now - time < CHAT_RATE_WINDOW_MS)) {
        chatRateBuckets.delete(key);
      }
    }
  }

  return false;
};

app.get('/api/chat/health', (req, res) => {
  res.json({
    ok: true,
    configured: Boolean(process.env.QWEN_BASE_URL && process.env.QWEN_API_KEY),
  });
});

app.post('/api/chat', async (req, res) => {
  const baseUrl = (process.env.QWEN_BASE_URL || '').replace(/\/+$/, '');
  const apiKey = process.env.QWEN_API_KEY || '';
  const model = process.env.QWEN_MODEL || 'qwen-chat';

  if (!baseUrl || !apiKey) {
    return res.status(503).json({
      error: 'The AI assistant is not configured yet. Please use the contact page.',
    });
  }

  if (isChatRateLimited(req.ip)) {
    return res.status(429).json({
      error: 'Too many messages. Please wait a few minutes and try again.',
    });
  }

  const rawMessages = req.body?.messages;

  if (!Array.isArray(rawMessages) || rawMessages.length === 0) {
    return res.status(400).json({ error: 'A messages array is required.' });
  }

  const messages = rawMessages
    .filter(
      (message) =>
        message &&
        (message.role === 'user' || message.role === 'assistant') &&
        typeof message.content === 'string'
    )
    .map((message) => ({
      role: message.role,
      content: message.content.trim().slice(0, 4000),
    }))
    .filter((message) => message.content.length > 0)
    .slice(-12);

  const lastMessage = messages[messages.length - 1];

  if (!lastMessage || lastMessage.role !== 'user') {
    return res.status(400).json({ error: 'The last message must come from the user.' });
  }

  const totalLength = messages.reduce((sum, message) => sum + message.content.length, 0);

  if (totalLength > 12000) {
    return res.status(413).json({
      error: 'This conversation is too long. Please start a new chat.',
    });
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 120000);

  res.on('close', () => {
    if (!res.writableEnded) {
      controller.abort();
    }
  });

  try {
    const requestBody = JSON.stringify({
      model,
      messages: [{ role: 'system', content: CHAT_SYSTEM_PROMPT }, ...messages],
      temperature: 0.5,
      top_p: 0.9,
      max_tokens: 512,
      stream: true,
    });

    let upstream;

    // The machine may just be waking up, so retry briefly while Qwen boots.
    for (let attempt = 0; attempt < 5; attempt += 1) {
      try {
        upstream = await fetch(`${baseUrl}/chat/completions`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${apiKey}`,
          },
          body: requestBody,
          signal: controller.signal,
        });
      } catch (error) {
        if (error.name === 'AbortError' || attempt === 4) {
          throw error;
        }
        await new Promise((resolve) => setTimeout(resolve, 1500));
        continue;
      }

      if ([502, 503, 504].includes(upstream.status) && attempt < 4) {
        await upstream.text().catch(() => '');
        await new Promise((resolve) => setTimeout(resolve, 1500));
        continue;
      }

      break;
    }

    if (!upstream.ok || !upstream.body) {
      const detail = await upstream.text().catch(() => '');
      console.error(`Chat upstream error ${upstream.status}: ${detail.slice(0, 300)}`);
      return res.status(502).json({
        error: 'The AI assistant is temporarily unavailable. Please try again or use the contact page.',
      });
    }

    res.status(200);
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('X-Accel-Buffering', 'no');

    const decoder = new TextDecoder();
    let buffer = '';
    let wroteContent = false;

    for await (const chunk of upstream.body) {
      buffer += decoder.decode(chunk, { stream: true });

      let newlineIndex;

      while ((newlineIndex = buffer.indexOf('\n')) !== -1) {
        const line = buffer.slice(0, newlineIndex).trim();
        buffer = buffer.slice(newlineIndex + 1);

        if (!line.startsWith('data:')) {
          continue;
        }

        const payload = line.slice(5).trim();

        if (!payload || payload === '[DONE]') {
          continue;
        }

        try {
          const parsed = JSON.parse(payload);
          const delta = parsed.choices?.[0]?.delta?.content;

          if (delta) {
            wroteContent = true;
            res.write(delta);
          }
        } catch {
          // Ignore malformed keepalive or partial lines.
        }
      }
    }

    if (!wroteContent && !res.headersSent) {
      return res.status(502).json({
        error: 'The AI assistant returned an empty response. Please try again.',
      });
    }

    res.end();
  } catch (err) {
    if (err.name === 'AbortError') {
      if (!res.writableEnded) {
        if (!res.headersSent) {
          res.status(504).json({
            error: 'The AI assistant took too long to respond. Please try again.',
          });
        } else {
          res.end('\n\n[The assistant was interrupted. Please try again.]');
        }
      }
      return;
    }

    console.error('Chat proxy failed:', err);

    if (!res.headersSent) {
      return res.status(502).json({
        error: 'Could not reach the AI assistant. Please try again.',
      });
    }

    res.end('\n\n[The connection to the assistant was interrupted. Please try again.]');
  } finally {
    clearTimeout(timeout);
  }
});

// When this server runs as a dedicated chat proxy, hide every other API route.
if (process.env.CHAT_ONLY === '1') {
  app.use('/api', (req, res) => res.status(404).json({ error: 'Not found.' }));
}

const csvEscape = (value) => {
  const str = String(value ?? '').replace(/\r?\n/g, ' ');
  return `"${str.replace(/"/g, '""')}"`;
};

app.post('/api/contact', (req, res) => {
  try {
    const { name = '', email = '', service = 'General Inquiry', message = '' } = req.body || {};

    if (!name || !email || !message) {
      return res.status(400).json({ success: false, message: 'Name, email, and message are required.' });
    }

    const serverDir = path.resolve('server');
    const csvPath = path.join(serverDir, 'contact-messages.csv');
    fs.mkdirSync(serverDir, { recursive: true });

    if (!fs.existsSync(csvPath)) {
      const header = ['Submitted At', 'Name', 'Email', 'Service', 'Message'].join(',') + '\n';
      fs.writeFileSync(csvPath, header, 'utf8');
    }

    const row = [new Date().toISOString(), name, email, service, message].map(csvEscape).join(',') + '\n';
    fs.appendFileSync(csvPath, row, 'utf8');

    return res.status(200).json({ success: true, message: 'Message stored in contact-messages.csv' });
  } catch (err) {
    console.error('Failed to store contact message:', err);
    return res.status(500).json({ success: false, message: 'Failed to store contact message.' });
  }
});

app.post('/api/careers/apply', (req, res) => {
  try {
    const {
      role = 'Product Management Intern',
      fullName = '',
      email = '',
      phone = '',
      city = '',
      education = '',
      availability = '',
      portfolioUrl = '',
      coverNote = '',
      resumeName = '',
      resumeBase64 = '',
    } = req.body || {};

    if (!fullName || !email || !phone) {
      return res.status(400).json({ success: false, message: 'Name, email, and phone are required.' });
    }

    const serverDir = path.resolve('server');
    const resumesDir = path.join(serverDir, 'resumes');
    const csvPath = path.join(serverDir, 'internship-applications.csv');

    fs.mkdirSync(resumesDir, { recursive: true });

    let savedResumePath = '';
    if (resumeBase64 && resumeName) {
      const safeName = `${Date.now()}_${path.basename(resumeName).replace(/[^a-zA-Z0-9._-]/g, '_')}`;
      savedResumePath = path.join(resumesDir, safeName);
      fs.writeFileSync(savedResumePath, Buffer.from(resumeBase64, 'base64'));
    }

    if (!fs.existsSync(csvPath)) {
      const header = [
        'Submitted At',
        'Role',
        'Full Name',
        'Email',
        'Phone',
        'City',
        'Education',
        'Availability',
        'Portfolio URL',
        'Cover Note',
        'Resume File',
      ].join(',') + '\n';
      fs.writeFileSync(csvPath, header, 'utf8');
    }

    const row = [
      new Date().toISOString(),
      role,
      fullName,
      email,
      phone,
      city,
      education,
      availability,
      portfolioUrl,
      coverNote,
      savedResumePath ? path.basename(savedResumePath) : resumeName,
    ]
      .map(csvEscape)
      .join(',') + '\n';

    fs.appendFileSync(csvPath, row, 'utf8');

    return res.status(200).json({
      success: true,
      message: 'Application stored in internship-applications.csv',
    });
  } catch (err) {
    console.error('Failed to store internship application:', err);
    return res.status(500).json({ success: false, message: 'Failed to store application.' });
  }
});

// Mock Data Routes
app.get('/api/services', (req, res) => {
  const services = [
    {
      title: "Web Development",
      description: "Crafting scalable, high-performance web applications using modern architectures. From responsive landing pages to complex enterprise solutions, I deliver clean, maintainable code that drives business growth."
    },
    {
      title: "App Development",
      description: "Engineering intuitive, cross-platform mobile experiences. utilizing React Native to build robust applications that provide seamless user interactions across Android and iOS ecosystems."
    },
    {
      title: "Content Creation",
      description: "Producing high-impact technical content that resonates with audiences. Specialized in breaking down complex concepts into engaging, digestible media formats for diverse platforms."
    },
    {
      title: "Video Editing",
      description: "Transforming raw footage into cinematic narratives. Expert in color grading, sound design, and pacing to create visually stunning stories that captivate viewers and enhance brand identity."
    },
    {
      title: "VFX & Animations",
      description: "Designing immersive visual experiences. Leveraging 3D tools and motion graphics to add depth, realism, and dynamic flair to digital interfaces and video productions."
    },
    {
      title: "Page Automation",
      description: "Streamlining operations through intelligent automation. Developing custom scripts and bots to eliminate repetitive tasks, optimize workflows, and boost operational efficiency."
    },
    {
      title: "UI/UX Design",
      description: "Designing intuitive and accessible user interfaces. Focusing on user-centered design principles to create engaging digital products that delight users."
    },
    {
      title: "SEO Optimization",
      description: "Optimizing websites for search engines to increase visibility and drive organic traffic. Implementing best practices for on-page and technical SEO."
    },
    {
      title: "Cloud Architecture",
      description: "Designing scalable and secure cloud infrastructure. Leveraging AWS/Azure services to ensure high availability and disaster recovery for enterprise applications."
    }
  ];
  res.json(services);
});

app.get('/api/experience', (req, res) => {
    const experience = [
        {
            role: "Senior Full Stack Developer",
            company: "TechSolutions Inc.",
            period: "2023 - Present",
            description: "Leading the development of enterprise-scale web applications. Architected microservices solutions and mentored junior developers. Improved system performance by 40%."
        },
        {
            role: "Freelance Creative Technologist",
            company: "Self-Employed",
            period: "2021 - 2023",
            description: "Delivered custom digital solutions for diverse clients. Combined technical development with creative content strategy to boost client engagement metrics."
        },
        {
            role: "Web Developer",
            company: "Digital Studio",
            period: "2020 - 2021",
            description: "Collaborated with designers to implement pixel-perfect user interfaces. Specialized in frontend animations and interactive experiences."
        },
        {
            role: "Frontend Developer Intern",
            company: "Creative Agencies",
            period: "2019 - 2020",
            description: "Assisted in the development of client websites. Gained hands-on experience with modern frontend frameworks and responsive design techniques."
        },
        {
            role: "Open Source Contributor",
            company: "GitHub Community",
            period: "2018 - Present",
            description: "Actively contributing to various open-source projects. Focusing on tooling, documentation, and community support for developer tools."
        }
    ];
    res.json(experience);
});

app.get('/api/stats', (req, res) => {
    const stats = [
        { value: 17, label: "Web Development", suffix: "+" },
        { value: 3, label: "App Development", suffix: "+" },
        { value: 100, label: "Client Satisfaction", suffix: "%" },
        { value: 24, label: "Support Available", suffix: "/7" },
    ];
    res.json(stats);
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
