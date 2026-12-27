#!/bin/bash
cd "$(dirname "$0")" || exit 1
for p in /opt/homebrew/bin /usr/local/bin "$HOME/.volta/bin" "$HOME"/.nvm/versions/node/*/bin "$HOME"/.local/share/fnm/node-versions/*/installation/bin; do [ -x "$p/node" ] && PATH="$p:$PATH"; done
if ! command -v node >/dev/null; then
  echo "This needs Node, a free program. Get it from nodejs.org, install it, then double click this again."; read -r -p "Press Enter to close."; exit 1
fi
node kit/put-online.mjs --mine; read -r -p "Press Enter to close."
