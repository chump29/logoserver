#!/usr/bin/env -S bash -e

bun lint
echo
./docs.sh

bun run build
