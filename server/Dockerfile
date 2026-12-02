FROM node:22-bookworm-slim
WORKDIR /app
COPY . .
RUN npm ci --omit=dev
USER node
CMD ["node","start-production.mjs"]
