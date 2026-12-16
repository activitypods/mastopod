FROM node:24-alpine

WORKDIR /app

COPY package.json yarn.lock ./
COPY agent/package.json agent/
COPY frontend/package.json frontend/
RUN yarn install --frozen-lockfile --ignore-engines && yarn cache clean

COPY . .

# Read by Vite: a rebuild is needed to change them
ARG PUBLIC_URL
ARG VITE_POD_PROVIDER_URL
ARG VITE_APP_LANG
ARG VITE_ORGANIZATION_NAME
ARG VITE_ORGANIZATION_URL
RUN yarn build

ENV NODE_ENV=production
ENV DATA_DIR=/data
ENV PORT=4000
EXPOSE 4000

CMD ["node", "agent/src/index.ts"]
