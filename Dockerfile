FROM node:24-alpine AS build

WORKDIR /app
COPY package.json ./
RUN npm install

COPY . .
ENV NITRO_PRESET=node_server
RUN npm run build

FROM node:24-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production HOST=0.0.0.0 PORT=8080
COPY --from=build /app/.output ./.output
EXPOSE 8080
CMD ["node", ".output/server/index.mjs"]
