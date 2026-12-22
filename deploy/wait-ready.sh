#!/usr/bin/env bash
set -euo pipefail

for attempt in $(seq 1 30); do
  if /usr/bin/curl --fail --silent --show-error --max-time 1 http://127.0.0.1:3000/api/ready >/dev/null; then
    exit 0
  fi
  sleep 1
done
printf '%s\n' 'TruPaid did not become database-ready within 60 seconds.' >&2
exit 1
