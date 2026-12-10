# Stage 1: build the React frontend
FROM node:22-slim AS web
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Stage 2: run the API and serve the built frontend from one container
FROM node:22-slim
WORKDIR /app/server
ENV NODE_ENV=production
COPY server/package*.json ./
RUN npm ci --omit=dev
COPY server/src ./src
COPY server/seed ./seed
COPY --from=web /app/dist /app/dist
RUN mkdir -p /data
ENV DB_PATH=/data/uk-hills.db
EXPOSE 4000
CMD ["node", "src/index.js"]
