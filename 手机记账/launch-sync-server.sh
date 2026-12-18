#!/bin/zsh
cd "$(dirname "$0")"
export PORT=24175
export CERT_PORT=24176
exec /usr/bin/python3 sync-server.py
