import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUp, MessageCircle, RotateCcw, Sparkles, X } from 'lucide-react';

// In development the Vite proxy forwards /api/chat to the local Express server.
// The production build talks to the chat proxy hosted on the Nexavanta Instabox
// machine. Override with VITE_CHAT_API_URL when hosting the proxy elsewhere.
const PROD_CHAT_URL =
  'https://5001-agrg34py7doi7qwzumyynmteea.instabox.tech/api/chat';

const CHAT_API_URL =
  import.meta.env.VITE_CHAT_API_URL ||
  (import.meta.env.DEV ? '/api/chat' : PROD_CHAT_URL);

const WELCOME_MESSAGE = {
  id: 'welcome',
  role: 'assistant',
  content:
    "Hi! I'm Nexa, the Nexavanta AI assistant. Ask me about our services, recent projects, or how to start a project.",
};

const SUGGESTIONS = [
  'What services do you offer?',
  'Show me recent projects',
  'How much does a website cost?',
  'How do I contact the team?',
];

const createMessageId = () =>
  `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const TypingDots = () => (
  <span className="inline-flex items-center gap-1 py-1">
    {[0, 1, 2].map((index) => (
      <span
        key={index}
        className="h-1.5 w-1.5 animate-bounce rounded-full bg-gray-400"
        style={{ animationDelay: `${index * 0.15}s` }}
      />
    ))}
  </span>
);

const MessageText = ({ content }) => {
  const pattern = /(\*\*[^*]+\*\*|\[[^\]]+\]\(https?:\/\/[^\s)]+\)|https?:\/\/[^\s)]+)/g;
  const nodes = [];
  let lastIndex = 0;
  let match;

  while ((match = pattern.exec(content)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(content.slice(lastIndex, match.index));
    }

    const token = match[0];
    const key = `part-${match.index}`;

    if (token.startsWith('**')) {
      nodes.push(
        <strong key={key} className="font-semibold text-white">
          {token.slice(2, -2)}
        </strong>
      );
    } else {
      const link = token.match(/^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/);
      const bareUrl = link ? null : token.match(/^(https?:\/\/[^\s)]*?)([.,;:!?]*)$/);

      if (!link && !bareUrl) {
        nodes.push(token);
        lastIndex = match.index + token.length;
        continue;
      }

      const href = link ? link[2] : bareUrl[1];
      const trailing = link ? '' : bareUrl[2];
      const label = link ? link[1] : href;
      const internalMatch = href.match(
        /^https?:\/\/(?:www\.)?nexavanta\.me\/?(?:#\/)?(about|team|services|projects|clients|enamalio|careers|contact)?\/?$/i
      );

      if (internalMatch) {
        const routePath = internalMatch[1] ? `/${internalMatch[1].toLowerCase()}` : '/';
        nodes.push(
          <Link
            key={key}
            to={routePath}
            className="text-accent underline decoration-accent/40 underline-offset-2 transition-colors hover:text-white"
          >
            {label}
          </Link>
        );
      } else {
        nodes.push(
          <a
            key={key}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="text-accent underline decoration-accent/40 underline-offset-2 transition-colors hover:text-white"
          >
            {label}
          </a>
        );
      }

      if (trailing) {
        nodes.push(trailing);
      }
    }

    lastIndex = match.index + token.length;
  }

  if (lastIndex < content.length) {
    nodes.push(content.slice(lastIndex));
  }

  return <>{nodes}</>;
};

const ChatWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([WELCOME_MESSAGE]);
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isSlow, setIsSlow] = useState(false);
  const [error, setError] = useState('');

  const listRef = useRef(null);
  const inputRef = useRef(null);
  const abortRef = useRef(null);
  const sendingRef = useRef(false);

  useEffect(() => {
    const list = listRef.current;
    if (list) {
      list.scrollTop = list.scrollHeight;
    }
  }, [messages, isSending, isSlow, error]);

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    if (!window.matchMedia('(min-width: 640px)').matches) {
      return undefined;
    }

    const timer = setTimeout(() => inputRef.current?.focus(), 250);
    return () => clearTimeout(timer);
  }, [isOpen]);

  useEffect(
    () => () => {
      abortRef.current?.abort();
    },
    []
  );

  const resizeInput = () => {
    const field = inputRef.current;
    if (!field) {
      return;
    }
    field.style.height = 'auto';
    field.style.height = `${Math.min(field.scrollHeight, 112)}px`;
  };

  const updateAssistant = (id, content, pending) => {
    setMessages((previous) =>
      previous.map((message) =>
        message.id === id ? { ...message, content, pending } : message
      )
    );
  };

  const generateReply = async (history) => {
    if (sendingRef.current) {
      return;
    }

    sendingRef.current = true;
    setIsSending(true);
    setIsSlow(false);
    setError('');

    const assistantId = createMessageId();
    setMessages([
      ...history,
      { id: assistantId, role: 'assistant', content: '', pending: true },
    ]);

    const slowTimer = setTimeout(() => setIsSlow(true), 7000);
    const controller = new AbortController();
    abortRef.current = controller;

    let full = '';

    try {
      const requestBody = JSON.stringify({
        messages: history
          .filter((message) => message.id !== 'welcome')
          .map(({ role, content }) => ({ role, content })),
      });

      let response;

      for (let attempt = 0; attempt < 3; attempt += 1) {
        try {
          response = await fetch(CHAT_API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: requestBody,
            signal: controller.signal,
          });
        } catch (err) {
          if (err.name === 'AbortError' || attempt === 2) {
            throw err;
          }
          await new Promise((resolve) => setTimeout(resolve, (attempt + 1) * 1500));
          continue;
        }

        if (response.ok) {
          break;
        }

        let message = `The assistant is unavailable right now (${response.status}).`;
        try {
          const data = await response.json();
          if (data?.error) {
            message = data.error;
          }
        } catch {
          // Keep the status-based message.
        }

        const error = new Error(message);
        error.status = response.status;

        if (attempt < 2 && [502, 503, 504].includes(response.status)) {
          await new Promise((resolve) => setTimeout(resolve, (attempt + 1) * 1500));
          continue;
        }

        throw error;
      }

      if (!response.body) {
        throw new Error('The assistant returned an empty response.');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) {
          break;
        }

        full += decoder.decode(value, { stream: true });
        updateAssistant(assistantId, full, true);
        setIsSlow(false);
      }

      full = full.trim();

      if (!full) {
        throw new Error('The assistant returned an empty response. Please try again.');
      }

      updateAssistant(assistantId, full, false);
    } catch (err) {
      if (err.name === 'AbortError') {
        return;
      }

      setMessages((previous) => {
        if (full.trim()) {
          return previous.map((message) =>
            message.id === assistantId
              ? { ...message, content: full.trim(), pending: false }
              : message
          );
        }
        return previous.filter((message) => message.id !== assistantId);
      });

      const friendlyMessage =
        err instanceof TypeError
          ? 'The assistant is offline right now. Please try again in a few minutes, or email info@nexavanta.me.'
          : err.message || 'Could not reach the assistant. Please try again.';

      setError(friendlyMessage);
    } finally {
      clearTimeout(slowTimer);
      abortRef.current = null;
      sendingRef.current = false;
      setIsSending(false);
      setIsSlow(false);
    }
  };

  const sendMessage = (text) => {
    const trimmed = text.trim();

    if (!trimmed || sendingRef.current) {
      return;
    }

    const userMessage = {
      id: createMessageId(),
      role: 'user',
      content: trimmed,
    };

    const history = [...messages, userMessage];
    setMessages(history);
    setInput('');

    if (inputRef.current) {
      inputRef.current.style.height = 'auto';
    }

    generateReply(history);
  };

  const retryLast = () => {
    if (sendingRef.current) {
      return;
    }

    const lastUserIndex = messages
      .map((message) => message.role)
      .lastIndexOf('user');

    if (lastUserIndex === -1) {
      return;
    }

    generateReply(messages.slice(0, lastUserIndex + 1));
  };

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="chat-panel"
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 320, damping: 30 }}
            role="dialog"
            aria-label="Nexavanta AI assistant"
            className="fixed bottom-20 left-3 right-3 z-[90] flex h-[min(72vh,560px)] max-h-[calc(100dvh_-_6.5rem)] flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0b1120]/95 shadow-2xl shadow-black/60 backdrop-blur-xl sm:bottom-24 sm:left-auto sm:right-6 sm:w-[380px]"
          >
            <div className="flex items-center gap-3 border-b border-white/10 bg-white/[0.03] px-4 py-3">
              <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary to-secondary shadow-lg shadow-primary/30">
                <Sparkles size={18} className="text-white" />
                <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-[#0b1120] bg-emerald-400" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-heading text-sm font-semibold text-white">Nexa AI</p>
                <p className="text-[11px] text-gray-400">Nexavanta assistant</p>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close chat"
                className="rounded-full p-2 text-gray-400 transition-colors hover:bg-white/10 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            <div
              ref={listRef}
              aria-live="polite"
              className="flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-4"
            >
              {messages.map((message) =>
                message.role === 'user' ? (
                  <div key={message.id} className="flex justify-end">
                    <div className="max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-br-md bg-gradient-to-r from-primary to-secondary px-4 py-2.5 text-sm leading-relaxed text-white shadow-lg shadow-primary/20">
                      {message.content}
                    </div>
                  </div>
                ) : (
                  <div key={message.id} className="flex items-start gap-2.5">
                    <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/10 text-accent">
                      <Sparkles size={14} />
                    </div>
                    <div className="max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-bl-md border border-white/10 bg-white/[0.06] px-4 py-2.5 text-sm leading-relaxed text-gray-100">
                      {message.pending && !message.content ? (
                        <TypingDots />
                      ) : (
                        <>
                          <MessageText content={message.content} />
                          {message.pending && (
                            <span className="ml-1 inline-block h-4 w-[2px] translate-y-[3px] animate-pulse bg-accent" />
                          )}
                        </>
                      )}
                    </div>
                  </div>
                )
              )}

              {isSlow && isSending && (
                <p className="pl-10 text-[11px] text-gray-500">
                  Waking up the assistant. The first reply can take up to a minute.
                </p>
              )}

              {error && (
                <div className="flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/10 px-3 py-2.5 text-xs text-red-200">
                  <span className="flex-1 leading-relaxed">{error}</span>
                  <button
                    type="button"
                    onClick={retryLast}
                    className="inline-flex shrink-0 items-center gap-1 rounded-full border border-red-400/30 px-2.5 py-1 font-medium text-red-100 transition-colors hover:bg-red-500/20"
                  >
                    <RotateCcw size={12} />
                    Retry
                  </button>
                </div>
              )}

              {messages.length === 1 && !error && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {SUGGESTIONS.map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      onClick={() => sendMessage(suggestion)}
                      className="rounded-full border border-white/10 bg-white/5 px-3 py-2 text-left text-xs text-gray-300 transition-colors hover:border-primary/50 hover:bg-primary/10 hover:text-white"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <form
              onSubmit={(event) => {
                event.preventDefault();
                sendMessage(input);
              }}
              className="border-t border-white/10 bg-white/[0.02] px-3 pb-3 pt-3"
            >
              <div className="relative">
                <textarea
                  ref={inputRef}
                  value={input}
                  onChange={(event) => {
                    setInput(event.target.value);
                    resizeInput();
                  }}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' && !event.shiftKey) {
                      event.preventDefault();
                      sendMessage(input);
                    }
                  }}
                  rows={1}
                  maxLength={1000}
                  placeholder="Ask about services, projects, or pricing…"
                  aria-label="Message the assistant"
                  className="max-h-28 w-full resize-none rounded-xl border border-white/10 bg-white/5 py-3 pl-4 pr-12 text-sm text-white transition-colors placeholder:text-gray-500 focus:border-primary/60 focus:bg-white/10 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || isSending}
                  aria-label="Send message"
                  className="absolute bottom-2 right-2 flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-r from-primary to-secondary text-white shadow-lg shadow-primary/25 transition-opacity disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ArrowUp size={16} />
                </button>
              </div>
              <p className="mt-2 text-center text-[10px] text-gray-500">
                AI assistant · may make mistakes
              </p>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-label={isOpen ? 'Close AI assistant' : 'Open AI assistant'}
        aria-expanded={isOpen}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="fixed bottom-4 right-4 z-[91] flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-primary to-secondary text-white shadow-xl shadow-primary/30 transition-shadow hover:shadow-primary/50 sm:bottom-6 sm:right-6"
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={isOpen ? 'close' : 'chat'}
            initial={{ opacity: 0, rotate: -90, scale: 0.6 }}
            animate={{ opacity: 1, rotate: 0, scale: 1 }}
            exit={{ opacity: 0, rotate: 90, scale: 0.6 }}
            transition={{ duration: 0.15 }}
            className="flex items-center justify-center"
          >
            {isOpen ? <X size={24} /> : <MessageCircle size={24} />}
          </motion.span>
        </AnimatePresence>
        {!isOpen && (
          <span className="absolute -right-0.5 -top-0.5 rounded-full bg-accent px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-dark shadow">
            AI
          </span>
        )}
      </motion.button>
    </>
  );
};

export default ChatWidget;
