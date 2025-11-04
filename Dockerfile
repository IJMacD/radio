FROM node:22.2-slim AS build
RUN apt-get update && apt-get install -y python3 make g++
WORKDIR /app
COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile --production

FROM node:22.2-slim AS final
RUN apt-get update \
    && apt-get install -y \
        icecast2 \
        media-types \
    && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY --from=build /app/node_modules ./node_modules
COPY package.json yarn.lock src ./
COPY icecast.xml /etc/icecast2/icecast.xml
COPY entrypoint.sh /entrypoint.sh
ENTRYPOINT [ "/entrypoint.sh" ]