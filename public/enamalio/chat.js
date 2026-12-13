(() => {
  const PROD_CHAT_URL =
    'https://5001-agrg34py7doi7qwzumyynmteea.instabox.tech/api/chat';
  const IS_LOCAL = ['localhost', '127.0.0.1'].includes(window.location.hostname);
  const CHAT_API_URL = IS_LOCAL ? '/api/chat' : PROD_CHAT_URL;

  const WELCOME =
    "Hi! I'm Nexa, the Enamalio & Nexavanta AI assistant. Ask me about features, offline mode, pricing (starting from ₹5,999/year), or your 10-day free trial.";

  const SUGGESTIONS = [
    'Does Enamalio work offline?',
    'How much does Enamalio cost?',
    'How do I start a free trial?',
    'Where is patient data stored?',
  ];

  const style = document.createElement('style');
  style.textContent = `
    .nexa-fab {
      position: fixed;
      right: 20px;
      bottom: 20px;
      z-index: 9999;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 12px 18px;
      border: 0;
      border-radius: 999px;
      background: linear-gradient(135deg, #2563eb, #0ea5e9);
      color: #fff;
      font: 700 14px/1 'Nunito', system-ui, sans-serif;
      box-shadow: 0 14px 32px rgba(37, 99, 235, 0.35);
      cursor: pointer;
      transition: transform 0.2s ease, box-shadow 0.2s ease;
    }
    .nexa-fab:hover {
      transform: translateY(-2px);
      box-shadow: 0 18px 36px rgba(37, 99, 235, 0.45);
    }
    .nexa-panel {
      position: fixed;
      right: 20px;
      bottom: 78px;
      z-index: 9999;
      width: min(380px, calc(100vw - 24px));
      height: min(540px, calc(100vh - 104px));
      display: none;
      flex-direction: column;
      border-radius: 22px;
      background: #0f172a;
      color: #e2e8f0;
      border: 1px solid rgba(255, 255, 255, 0.12);
      box-shadow: 0 24px 60px rgba(15, 23, 42, 0.45);
      overflow: hidden;
      font-family: 'Nunito', system-ui, sans-serif;
    }
    .nexa-panel.open {
      display: flex;
    }
    .nexa-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 14px 16px;
      background: linear-gradient(135deg, rgba(37, 99, 235, 0.22), rgba(14, 165, 233, 0.14));
      border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    }
    .nexa-head-title {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }
    .nexa-head-title strong {
      font-size: 15px;
      color: #fff;
    }
    .nexa-head-title small {
      font-size: 12px;
      color: #93c5fd;
    }
    .nexa-head-actions {
      display: flex;
      gap: 6px;
    }
    .nexa-icon-btn {
      width: 30px;
      height: 30px;
      border-radius: 999px;
      border: 1px solid rgba(255, 255, 255, 0.12);
      background: rgba(255, 255, 255, 0.06);
      color: #cbd5e1;
      font-size: 15px;
      cursor: pointer;
    }
    .nexa-icon-btn:hover {
      background: rgba(255, 255, 255, 0.14);
      color: #fff;
    }
    .nexa-messages {
      flex: 1;
      overflow-y: auto;
      padding: 14px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .nexa-msg {
      max-width: 86%;
      padding: 10px 13px;
      border-radius: 16px;
      font-size: 13.5px;
      line-height: 1.5;
      white-space: pre-wrap;
      word-break: break-word;
    }
    .nexa-msg.assistant {
      align-self: flex-start;
      background: rgba(255, 255, 255, 0.07);
      border: 1px solid rgba(255, 255, 255, 0.08);
      color: #e2e8f0;
    }
    .nexa-msg.user {
      align-self: flex-end;
      background: linear-gradient(135deg, #2563eb, #0ea5e9);
      color: #fff;
    }
    .nexa-msg a {
      color: #38bdf8;
      text-decoration: underline;
    }
    .nexa-suggestions {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      padding: 0 14px 10px;
    }
    .nexa-chip {
      border: 1px solid rgba(56, 189, 248, 0.3);
      background: rgba(56, 189, 248, 0.1);
      color: #bae6fd;
      border-radius: 999px;
      padding: 6px 10px;
      font-size: 12px;
      cursor: pointer;
      font-family: inherit;
    }
    .nexa-chip:hover {
      background: rgba(56, 189, 248, 0.22);
      color: #fff;
    }
    .nexa-form {
      display: flex;
      gap: 8px;
      padding: 10px 12px 12px;
      border-top: 1px solid rgba(255, 255, 255, 0.1);
      background: rgba(15, 23, 42, 0.96);
    }
    .nexa-input {
      flex: 1;
      border: 1px solid rgba(255, 255, 255, 0.14);
      background: rgba(255, 255, 255, 0.06);
      color: #fff;
      border-radius: 12px;
      padding: 9px 12px;
      font-size: 13.5px;
      font-family: inherit;
      outline: none;
    }
    .nexa-input:focus {
      border-color: #38bdf8;
    }
    .nexa-send {
      border: 0;
      border-radius: 12px;
      padding: 0 14px;
      background: linear-gradient(135deg, #2563eb, #0ea5e9);
      color: #fff;
      font-weight: 700;
      font-size: 13px;
      cursor: pointer;
    }
    .nexa-send:disabled {
      opacity: 0.55;
      cursor: not-allowed;
    }
  `;
  document.head.appendChild(style);

  const fab = document.createElement('button');
  fab.type = 'button';
  fab.className = 'nexa-fab';
  fab.setAttribute('aria-label', 'Open Nexa AI Assistant');
  fab.innerHTML = '<span>Ask Nexa</span>';

  const panel = document.createElement('div');
  panel.className = 'nexa-panel';
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', 'Nexa AI Assistant');
  panel.innerHTML = `
    <div class="nexa-head">
      <div class="nexa-head-title">
        <strong>Nexa AI</strong>
        <small>Enamalio &amp; Nexavanta Assistant</small>
      </div>
      <div class="nexa-head-actions">
        <button type="button" class="nexa-icon-btn" data-nexa-reset title="Reset chat">↺</button>
        <button type="button" class="nexa-icon-btn" data-nexa-close title="Close chat">✕</button>
      </div>
    </div>
    <div class="nexa-messages" data-nexa-list></div>
    <div class="nexa-suggestions" data-nexa-suggestions></div>
    <form class="nexa-form" data-nexa-form>
      <input class="nexa-input" data-nexa-input type="text" placeholder="Ask about Enamalio..." autocomplete="off" />
      <button class="nexa-send" data-nexa-send type="submit">Send</button>
    </form>
  `;

  document.body.appendChild(fab);
  document.body.appendChild(panel);

  const listEl = panel.querySelector('[data-nexa-list]');
  const suggestionsEl = panel.querySelector('[data-nexa-suggestions]');
  const formEl = panel.querySelector('[data-nexa-form]');
  const inputEl = panel.querySelector('[data-nexa-input]');
  const sendBtn = panel.querySelector('[data-nexa-send]');
  const resetBtn = panel.querySelector('[data-nexa-reset]');
  const closeBtn = panel.querySelector('[data-nexa-close]');

  let history = [{ role: 'assistant', content: WELCOME, isWelcome: true }];
  let sending = false;

  const escapeHtml = (str) =>
    str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  const formatMessage = (text) => {
    const escaped = escapeHtml(text);
    return escaped
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(
        /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,
        '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>'
      )
      .replace(
        /(^|[\s(])(https?:\/\/[^\s)<]+)/g,
        '$1<a href="$2" target="_blank" rel="noopener noreferrer">$2</a>'
      );
  };

  const render = () => {
    listEl.innerHTML = '';
    history.forEach((msg) => {
      const div = document.createElement('div');
      div.className = `nexa-msg ${msg.role}`;
      div.innerHTML = msg.content ? formatMessage(msg.content) : 'Thinking...';
      listEl.appendChild(div);
    });
    listEl.scrollTop = listEl.scrollHeight;
    suggestionsEl.style.display = history.length <= 1 ? 'flex' : 'none';
  };

  SUGGESTIONS.forEach((prompt) => {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'nexa-chip';
    chip.textContent = prompt;
    chip.addEventListener('click', () => sendMessage(prompt));
    suggestionsEl.appendChild(chip);
  });

  const sendMessage = async (text) => {
    const trimmed = text.trim();
    if (!trimmed || sending) return;

    sending = true;
    sendBtn.disabled = true;
    inputEl.value = '';

    history.push({ role: 'user', content: trimmed });
    const assistantMsg = { role: 'assistant', content: '' };
    history.push(assistantMsg);
    render();

    try {
      const payload = {
        messages: history
          .filter((m) => !m.isWelcome && m !== assistantMsg)
          .map(({ role, content }) => ({ role, content })),
      };

      const response = await fetch(CHAT_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok || !response.body) {
        throw new Error('Assistant unavailable right now.');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let full = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        full += decoder.decode(value, { stream: true });
        assistantMsg.content = full;
        render();
      }

      if (!full.trim()) {
        assistantMsg.content =
          'Please contact us on WhatsApp at +91 99528 13588 or info@nexavanta.me.';
        render();
      }
    } catch {
      assistantMsg.content =
        'The assistant is offline right now. Message us on WhatsApp at https://wa.me/919952813588 or email info@nexavanta.me.';
      render();
    } finally {
      sending = false;
      sendBtn.disabled = false;
    }
  };

  fab.addEventListener('click', () => {
    panel.classList.toggle('open');
    if (panel.classList.contains('open')) {
      inputEl.focus();
    }
  });

  closeBtn.addEventListener('click', () => panel.classList.remove('open'));

  resetBtn.addEventListener('click', () => {
    history = [{ role: 'assistant', content: WELCOME, isWelcome: true }];
    render();
  });

  formEl.addEventListener('submit', (e) => {
    e.preventDefault();
    sendMessage(inputEl.value);
  });

  render();
})();
