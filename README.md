[![SemApps](https://badgen.net/badge/Powered%20by/SemApps/28CDFB)](https://semapps.org)

# Mastopod

A Mastodon-compatible app that saves all data on your Pod.

Built on the [ActivityPods](https://activitypods.org) framework. The agent stores no data, only its key and the users who registered the app (in `data/`).

The app depends on features which are only available on the `next` branch of ActivityPods (`2.4.0-next.*` versions).

## Requirements

- Node 24 and Yarn 1
- Docker

## Run the Pod provider

```bash
docker compose up -d
```

The `docker-compose.yml` file runs the Pod provider from the `activitypods/backend:next` and `activitypods/frontend:next` images, with Oxigraph, Redis and Mailcatcher. The backend is available on http://localhost:3000 and the frontend on http://localhost:5000. The backend uses the host network, to reach the app on `localhost` (Linux only). The emails sent by the Pod provider can be read on http://localhost:1080.

## Run the app

```bash
cp .env.example .env
yarn install
yarn run dev
```

The app is available on http://localhost:4005. Always use this URL, not the Vite port: the agent serves the client ID (`/app.json`) and the frontend.

## Deploy with Docker

```bash
docker build -t mastopod \
  --build-arg PUBLIC_URL=https://mastopod.com \
  --build-arg VITE_POD_PROVIDER_URL=https://mypod.store \
  .
docker run -d -p 4000:4000 -v ./data:/data -e PUBLIC_URL=https://mastopod.com mastopod
```

`PUBLIC_URL` is needed at build time (the client ID is generated with it) and at runtime. The `VITE_*` variables (see `.env.example`) are only read at build time. The `/data` volume keeps the agent key and the users who registered the app: back it up.

## Funding

This project is funded through the [NGI0 Entrust Fund](https://nlnet.nl/entrust), a fund
established by [NLnet](https://nlnet.nl) with financial support from the European Commission's
[Next Generation Internet](https://ngi.eu) program, under the aegis of DG Communications Networks,
Content and Technology under grant agreement No 101069594. Learn more on the [NLnet project page](https://nlnet.nl/project/ActivityPods).

[<img src="https://nlnet.nl/logo/banner.png" alt="NLNet foundation logo" width="300" />](https://nlnet.nl/)
[<img src="https://nlnet.nl/image/logos/NGI0Entrust_tag.svg" alt="NGI Zero Entrust Logo" width="300" />](https://nlnet.nl/entrust)
