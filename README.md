# FraudGuard frontend

React, TypeScript, Vite, Tailwind CSS.

```bash
npm install
npm run dev          # http://localhost:5173
npm run typecheck
npm run lint
npm test             # unit tests
npm run test:e2e     # browser tests; first run: npx playwright install chromium
npm run build
```

## Demo data and the real backend

With no configuration the site runs on fictional data from `src/lib/demo/` and shows a "Demo data" label. It never gives a verdict on a visitor's own content.

To connect the backend, copy `.env.example` to `.env` and set `VITE_API_BASE_URL`. If a response differs from `src/lib/types.ts`, convert it in `src/lib/api.ts`. Pages only use the interface in `src/lib/contract.ts`.

- Product name, upload types and size limits: `src/config.ts`
- Colors and fonts: `src/index.css`
