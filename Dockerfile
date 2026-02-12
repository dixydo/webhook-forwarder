FROM node:22-alpine AS builder
RUN corepack enable && corepack prepare pnpm@10.15.0 --activate
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .

FROM node:22-alpine AS runner
ARG PORT=3005
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=$PORT

COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./
COPY --from=builder /app/config.js ./
COPY --from=builder /app/src ./src

EXPOSE $PORT
CMD ["node", "--no-deprecation", "src/index.js"]
