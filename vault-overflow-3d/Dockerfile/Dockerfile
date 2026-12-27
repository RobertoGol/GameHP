FROM node:22-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install --omit=dev

COPY shared ./shared
COPY server ./server

USER node

EXPOSE 8080

CMD ["node", "server/server.js"]
