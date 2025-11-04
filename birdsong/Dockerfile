FROM node:22.2-slim AS build
RUN apt-get update && apt-get install -y python3 make g++
WORKDIR /app
COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile --production

FROM node:22.2-slim AS final
WORKDIR /app
COPY --from=build /app/node_modules ./node_modules
COPY package.json yarn.lock ./
COPY src ./src
CMD [ "node", "/app/src/index.birdsong.js" ]