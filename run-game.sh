#!/bin/sh
set -e

cd "$(dirname "$0")"
npm run build:single
open "dist/semaphore-hero.html"