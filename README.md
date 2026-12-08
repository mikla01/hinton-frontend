# HINTON Frontend (*Hint On*)

React 18 + Vite 5 + Tailwind CSS 3 + React Query + i18next (ES/EN) + Chrome PWA.
Proxies `/api/` to `http://hinton_backend:8000` over the shared `bet_network`.

```bash
cd ~/hinton-frontend
docker compose build hinton_frontend
docker compose up -d hinton_frontend
```
