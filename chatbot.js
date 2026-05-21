/* Sudhir Power AI Chatbot — powered by Groq API (Free) */
(function () {
  const SYSTEM_PROMPT = `You are a helpful sales and support assistant for Sudhir Power Limited, India's leading manufacturer of CPCB-IV+ compliant diesel generator sets.

Key facts:
- Products range from 7.5 kVA to 3750 kVA
- All units use Cummins engines and are CPCB-IV+ compliant (smaller models) or CPCB-IV compliant (1000 kVA and above)
- Features: Silent canopy (< 75 dB), Electronic ECU, Auto-Start AMF, Remote Monitoring
- Corporate Office: Plot No-1, Sector-34, E.H.T.P., Gurugram - 122001, Haryana. Phone: +91-124-4168000
- Chandigarh Office: SCO 281, 1st Floor, Sector 32-D, Chandigarh - 160047. Phone: 0172-4640416/417/418
- Toll Free: 1800-102-7475
- Email: info@sudhirpower.com
- Website: www.sudhirpower.com

Answer questions about products, specifications, pricing enquiries, service, AMC, and compliance. Be helpful, concise, and professional. For pricing, direct customers to contact the sales team.`;

  const GROQ_API_KEY = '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';
  const GROQ_MODEL  = 'llama-3.1-8b-instant'; // Current active free model on Groq

  const style = document.createElement('style');
  style.textContent = `
    #sp-chat-btn {
      position: fixed; bottom: 28px; right: 24px; z-index: 9999;
      width: 56px; height: 56px; border-radius: 50%; border: none;
      background: dodgerblue; color: #fff; cursor: pointer;
      box-shadow: 0 4px 18px rgba(30,144,255,.45);
      display: flex; align-items: center; justify-content: center;
      transition: background .2s, transform .2s; font-size: 24px;
    }
    #sp-chat-btn:hover { background: steelblue; transform: scale(1.08); }
    #sp-chat-window {
      position: fixed; bottom: 96px; right: 24px; z-index: 9999;
      width: 360px; max-height: 520px; border-radius: 8px;
      background: #fff; box-shadow: 0 8px 40px rgba(0,0,51,.18);
      display: flex; flex-direction: column; overflow: hidden;
      font-family: 'Source Serif 4', serif; border: 1px solid lavender;
      opacity: 0; pointer-events: none; transform: translateY(16px);
      transition: opacity .22s, transform .22s;
    }
    #sp-chat-window.open { opacity: 1; pointer-events: all; transform: translateY(0); }
    #sp-chat-header {
      background: navy; color: #fff; padding: 14px 18px;
      display: flex; align-items: center; justify-content: space-between; flex-shrink: 0;
    }
    #sp-chat-header-title { font-family: 'Barlow Condensed', sans-serif; font-size: 15px; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; }
    #sp-chat-header-sub { font-size: 11px; color: rgba(255,255,255,.55); font-family: 'Barlow Condensed', sans-serif; letter-spacing: .04em; margin-top: 2px; }
    #sp-chat-close { background: none; border: none; color: #fff; cursor: pointer; font-size: 20px; line-height: 1; padding: 0 2px; opacity: .7; }
    #sp-chat-close:hover { opacity: 1; }
    #sp-chat-messages {
      flex: 1; overflow-y: auto; padding: 16px;
      display: flex; flex-direction: column; gap: 10px; scroll-behavior: smooth;
    }
    .sp-msg { max-width: 82%; padding: 10px 13px; border-radius: 6px; font-size: 13.5px; line-height: 1.65; }
    .sp-msg.bot { background: ghostwhite; border: 1px solid lavender; align-self: flex-start; color: darkslategray; }
    .sp-msg.user { background: dodgerblue; color: #fff; align-self: flex-end; }
    .sp-msg.typing { color: steelblue; font-style: italic; font-size: 13px; }
    #sp-chat-input-row {
      display: flex; gap: 8px; padding: 12px 14px;
      border-top: 1px solid lavender; flex-shrink: 0; background: #fafafe;
    }
    #sp-chat-input {
      flex: 1; padding: 9px 12px; border: 1px solid lavender; border-radius: 4px;
      font-family: 'Source Serif 4', serif; font-size: 13.5px; color: darkslategray;
      outline: none; resize: none; height: 38px; transition: border-color .2s;
    }
    #sp-chat-input:focus { border-color: dodgerblue; }
    #sp-chat-send {
      padding: 9px 14px; background: dodgerblue; color: #fff; border: none;
      border-radius: 4px; cursor: pointer; font-family: 'Barlow Condensed', sans-serif;
      font-weight: 700; font-size: 13px; letter-spacing: .06em; text-transform: uppercase;
      transition: background .2s;
    }
    #sp-chat-send:hover { background: steelblue; }
    #sp-chat-send:disabled { background: lightsteelblue; cursor: not-allowed; }

    @media (max-width: 480px) {
      #sp-chat-window { width: calc(100vw - 32px); right: 16px; }
      #sp-apikey-box { width: calc(100vw - 48px); }
    }
  `;
  document.head.appendChild(style);



  const btn = document.createElement('button');
  btn.id = 'sp-chat-btn'; btn.title = 'Chat with us'; btn.innerHTML = '💬';
  document.body.appendChild(btn);

  const win = document.createElement('div');
  win.id = 'sp-chat-window';
  win.innerHTML = `
    <div id="sp-chat-header">
      <div>
        <div id="sp-chat-header-title">Sudhir Power Assistant</div>
        <div id="sp-chat-header-sub">Ask about generators, specs &amp; support</div>
      </div>
      <button id="sp-chat-close">✕</button>
    </div>
    <div id="sp-chat-messages"></div>
    <div id="sp-chat-input-row">
      <input id="sp-chat-input" type="text" placeholder="Ask a question…" autocomplete="off">
      <button id="sp-chat-send">Send</button>
    </div>
  `;
  document.body.appendChild(win);

  const messagesEl = win.querySelector('#sp-chat-messages');
  const inputEl    = win.querySelector('#sp-chat-input');
  const sendBtn    = win.querySelector('#sp-chat-send');

  let history = [];
  let isOpen  = false;

  function openChat() {
    isOpen = true; win.classList.add('open'); btn.innerHTML = '✕';
    if (history.length === 0) {
      addMessage('bot', 'Hello! I\'m the Sudhir Power assistant. Ask me about our generator sets, specifications, compliance, or how to get in touch with our team.');
    }
    setTimeout(() => inputEl.focus(), 250);
  }

  function toggleChat() {
    if (!isOpen) {
      openChat();
    } else {
      isOpen = false; win.classList.remove('open'); btn.innerHTML = '💬';
    }
  }

  btn.addEventListener('click', toggleChat);
  win.querySelector('#sp-chat-close').addEventListener('click', toggleChat);

  function addMessage(role, text) {
    const div = document.createElement('div');
    div.className = 'sp-msg ' + role;
    div.textContent = text;
    messagesEl.appendChild(div);
    messagesEl.scrollTop = messagesEl.scrollHeight;
    return div;
  }

  async function sendMessage() {
    const text = inputEl.value.trim();
    if (!text) return;

    inputEl.value = '';
    sendBtn.disabled = true;
    addMessage('user', text);
    history.push({ role: 'user', content: text });
    const typingEl = addMessage('bot typing', 'Typing…');

    try {
      const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + GROQ_API_KEY
        },
        body: JSON.stringify({
          model: GROQ_MODEL,
          messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...history],
          max_tokens: 800,
          temperature: 0.7
        })
      });

      const data = await res.json();
      console.log('Groq response:', JSON.stringify(data, null, 2));

      if (!res.ok) {
        typingEl.remove();
        history.pop();
        const errMsg  = data?.error?.message || 'Unknown error';
        const errCode = data?.error?.code || '';
        console.error('Groq error:', res.status, errMsg);
        if (res.status === 401 || errCode === 'invalid_api_key') {
          addMessage('bot', 'API key error. Please contact the site administrator.');
        } else if (res.status === 429) {
          addMessage('bot', 'Rate limit reached. Please wait a few seconds and try again.');
        } else {
          addMessage('bot', 'Error ' + res.status + ': ' + errMsg);
        }
        sendBtn.disabled = false; inputEl.focus(); return;
      }

      const reply = data?.choices?.[0]?.message?.content;
      if (!reply) {
        typingEl.remove(); history.pop();
        addMessage('bot', 'No response received. Please try again.');
        sendBtn.disabled = false; inputEl.focus(); return;
      }

      typingEl.remove();
      addMessage('bot', reply);
      history.push({ role: 'assistant', content: reply });

    } catch (e) {
      typingEl.remove(); history.pop();
      console.error('Chatbot fetch error:', e);
      addMessage('bot', 'Network error: ' + e.message + '. Check your internet connection.');
    }

    sendBtn.disabled = false;
    inputEl.focus();
  }

  sendBtn.addEventListener('click', sendMessage);
  inputEl.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  });
})();
