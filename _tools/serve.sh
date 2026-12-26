#!/bin/bash
# serve.sh <папка> <команда…>: поднять сервер на время команды и убрать за собой
cd "$1" || exit 1; shift
fuser -k 4999/tcp 2>/dev/null; sleep .3
python3 -m http.server 4999 >/dev/null 2>&1 & P=$!; trap "kill $P 2>/dev/null" EXIT; sleep .7
"$@"
