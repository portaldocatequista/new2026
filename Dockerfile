# Stage 1: Build Frontend
FROM node:20-alpine AS build-frontend
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

# Stage 2: Production
FROM node:20-alpine
WORKDIR /app

# Copy built frontend
COPY --from=build-frontend /app/dist ./dist

# Copy backend and schema
COPY server ./server
COPY postgres-schema.sql ./
WORKDIR /app/server
RUN npm install

# Environment variables
ENV NODE_ENV=production
ENV TZ=America/Sao_Paulo
ENV PORT=80

EXPOSE 80

CMD ["node", "index.js"]
