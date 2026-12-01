FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json* ./
# postinstall runs `prisma generate` — schema must exist before npm ci
COPY prisma ./prisma
RUN npm ci

FROM node:22-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# Next may expect public/ even when the app has no static assets
RUN mkdir -p public

# .env is dockerignored — pass required build-time env via ARG from compose.
ARG NEXT_PUBLIC_BASE_PATH=/bidding
ENV NEXT_PUBLIC_BASE_PATH=$NEXT_PUBLIC_BASE_PATH

# next build collects page data and validates AUTH_SECRET (see src/lib/auth/secret.ts)
ARG AUTH_SECRET
ENV AUTH_SECRET=$AUTH_SECRET

RUN npx prisma generate && npm run build

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/package.json ./
COPY --from=builder /app/package-lock.json* ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/scripts ./scripts
COPY --from=builder /app/src ./src
COPY --from=builder /app/app ./app
COPY --from=builder /app/middleware.ts ./
COPY --from=builder /app/next.config.ts ./
COPY --from=builder /app/tsconfig.json ./
EXPOSE 3002
CMD ["npm", "run", "start"]
