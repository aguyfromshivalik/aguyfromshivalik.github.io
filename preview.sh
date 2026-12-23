#!/usr/bin/env bash
# Preview the site on this computer: http://localhost:4000
# Nothing here is published. The live site changes only when you push to GitHub.
#
# Usage: ./preview.sh [port]
set -e
cd "$(dirname "$0")"
if [ -x "$HOME/miniconda3/envs/website/bin/bundle" ]; then
  export PATH="$HOME/miniconda3/envs/website/bin:$PATH"
fi
export LANG="${LANG:-C.UTF-8}"
exec bundle exec jekyll serve --host 127.0.0.1 --port "${1:-4000}"
