FROM node:22-alpine

WORKDIR /app
ENV NODE_ENV=production

COPY package*.json ./
RUN npm install --omit=dev && npm cache clean --force

COPY shared ./shared
COPY server ./server

USER node

EXPOSE 8080

CMD ["node", "server/server.js"]
