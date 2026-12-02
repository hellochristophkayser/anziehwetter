FROM node:24-slim
WORKDIR /app
COPY src ./src
COPY server.mjs package.json ./
ENV PORT=8080
USER node
CMD ["node", "server.mjs"]
