#!/usr/bin/env -S bash -e

clear

pkg=$(bun --print "const p = require('./package.json'); p.name + '@' + p.version")

bun pm version patch --no-git-tag-version

./build.sh

bun lint:dist

npm unpublish "$pkg" --force || :

bun pm pack --ignore-scripts --cwd dist --filename package.tgz
bun publish dist/package.tgz
rm -f dist/package.tgz
