# syntax=docker/dockerfile:1

FROM node:20-alpine AS base
WORKDIR /app
RUN apk add --no-cache libc6-compat openssl

FROM base AS deps
COPY package.json package-lock.json* ./
COPY prisma ./prisma
RUN npm ci --include=optional || npm install --include=optional
RUN SHARP_VERSION=$(node -p "require('./package-lock.json').packages['node_modules/sharp'].version") && npm install --include=optional --no-save sharp@$SHARP_VERSION

FROM base AS build
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npx prisma generate && npm run build
RUN npx tsc prisma/seed.ts --outDir /app/dist-seed --rootDir prisma --module commonjs --moduleResolution node --target es2020 --esModuleInterop --skipLibCheck

FROM base AS runner
ENV NODE_ENV=production
ENV UPLOAD_DIR=/app/uploads

RUN addgroup --system --gid 1001 nodejs \
 && adduser --system --uid 1001 appuser

COPY --from=deps /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY --from=build /app/dist-seed ./dist-seed
COPY --from=build /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=build /app/package.json ./package.json
COPY prisma ./prisma

RUN mkdir -p /app/uploads && chown -R appuser:nodejs /app/uploads
USER appuser

EXPOSE 4000

CMD ["sh", "-c", "npx prisma migrate deploy && node dist-seed/seed.js && node dist/server.js"]
