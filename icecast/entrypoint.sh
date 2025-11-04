#!/bin/bash
set -e

if [ "$#" != "0" ]; then
    exec "$@"
fi

export ICECAST_HOSTNAME=${ICECAST_HOSTNAME:-localhost}
export ICECAST_PORT=${ICECAST_PORT:-8000}
export ICECAST_SOURCE_PASSWORD=${ICECAST_SOURCE_PASSWORD:-hackme}
export ICECAST_ADMIN_USERNAME=${ICECAST_ADMIN_USERNAME:-admin}
export ICECAST_ADMIN_PASSWORD=${ICECAST_ADMIN_PASSWORD:-hackme}
export ICECAST_LOCATION=${ICECAST_LOCATION:-Earth}
export ICECAST_ADMIN=${ICECAST_ADMIN:-icemaster@localhost}

echo "Generating icecast.xml configuration file..."
envsubst < /icecast.xml.template > /etc/icecast2/icecast.xml

echo "Starting Icecast server..."
exec /usr/bin/icecast2 -c /etc/icecast2/icecast.xml