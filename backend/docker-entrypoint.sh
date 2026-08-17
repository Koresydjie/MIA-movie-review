#!/bin/sh
set -e

npx prisma migrate deploy

if [ "$NODE_ENV" != "production" ]; then
  npx prisma db seed
fi

exec node dist/server.js
