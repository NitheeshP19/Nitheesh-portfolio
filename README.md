# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## AI chatbot

The site ships a floating AI assistant ("Nexa") backed by Qwen:

- Widget: `src/components/ChatWidget.jsx` (rendered on every page from `App.jsx`)
- Knowledge base: `server/chat-prompt.js` — edit this file to change what the assistant knows and how it scopes answers. After editing, copy it to `/data/nexa-chat/server/` on the Instabox machine and run `sudo systemctl restart nexa-chat`.
- Proxy: `POST /api/chat` in `server/index.js` — streams tokens, rate limits to 30 messages / 10 min per IP, and keeps the Qwen key server-side
- Development: `npm run dev:full` (Vite proxies `/api/chat` to `localhost:5000`)
- Production: the built site calls the hosted proxy at `https://5001-agrg34py7doi7qwzumyynmteea.instabox.tech/api/chat`; set `VITE_CHAT_API_URL` to point elsewhere

Copy `.env.example` to `.env` and fill in `QWEN_BASE_URL`, `QWEN_API_KEY`, and `QWEN_MODEL`. Never prefix the API key with `VITE_` — Vite would embed it in the public bundle.

The chat proxy can run anywhere Node runs:

```bash
npm install
npm run server
```

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
