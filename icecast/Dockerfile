FROM ubuntu:22.04 AS final
RUN apt-get update \
    && apt-get install -y \
        gettext-base \
        icecast2 \
        media-types \
    && rm -rf /var/lib/apt/lists/*
COPY icecast.xml.template entrypoint.sh /
ENTRYPOINT [ "/entrypoint.sh" ]