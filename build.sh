#!/bin/bash

docker build icecast -t ijmacd/icecast $@
for radio in bells birdsong clock; do
    docker build $radio -t ijmacd/${radio}-radio $@
done