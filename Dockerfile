FROM node:24-bookworm-slim AS base
RUN apt-get update && apt-get install -y --no-install-recommends fonts-dejavu-core ca-certificates && rm -rf /var/lib/apt/lists/*

FROM base AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY index.html tsconfig.json ./
COPY src ./src
RUN npm run lint && npm run typecheck && npm test && npm run build

FROM base
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev && mkdir .local && chown node:node .local
COPY --from=build /app/dist ./dist
COPY --from=build /app/src ./src
ENV NODE_ENV=production PORT=3000
USER node
EXPOSE 3000
CMD ["node","src/server/start.ts"]
