# ---- Сборка ----
FROM node:22-alpine AS builder

WORKDIR /app

# Сначала зависимости, чтобы кеш слоёв работал эффективнее
COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

# ---- Запуск ----
FROM node:22-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV NITRO_HOST=0.0.0.0
ENV NITRO_PORT=3000

# Nitro кладёт всё необходимое в .output, node_modules не нужны
COPY --from=builder /app/.output ./.output

USER node

EXPOSE 3000

CMD ["node", ".output/server/index.mjs"]