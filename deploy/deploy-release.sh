#!/usr/bin/env bash
set -euo pipefail

# Run on VPS as deploy. Release archive is supplied as $1 and release ID as $2.
archive=${1:?archive path required}
release_id=${2:?release id required}
[[ "$release_id" =~ ^[A-Za-z0-9._-]{1,80}$ ]] || { echo 'invalid release id' >&2; exit 2; }
trap 'rm -f -- "$archive" "$0"' EXIT
base=/opt/trupaid
release="$base/releases/$release_id"
[[ -f /etc/trupaid/trupaid.env ]] || { echo 'Missing /etc/trupaid/trupaid.env' >&2; exit 1; }
[[ -d /var/lib/trupaid && -w /var/lib/trupaid ]] || { echo 'Persistent data directory is missing or not writable' >&2; exit 1; }
[[ -d /var/lib/trupaid/backups && -w /var/lib/trupaid/backups ]] || { echo 'Persistent backup directory is missing or not writable' >&2; exit 1; }
[[ -f /var/lib/trupaid/trupaid.sqlite ]] || { echo 'Provision/restore the production database before deployment; refusing to initialize an empty database' >&2; exit 1; }
sudo -n -l /usr/bin/systemctl restart trupaid.service >/dev/null 2>&1 && sudo -n -l /usr/bin/systemctl stop trupaid.service >/dev/null 2>&1 && sudo -n -l /usr/bin/systemctl enable trupaid.service >/dev/null 2>&1 || { echo 'deploy lacks required narrowly-scoped systemctl enable/restart/stop permissions' >&2; exit 1; }
mkdir -p "$base/releases"
[[ ! -e "$release" ]] || { echo 'release already exists' >&2; exit 1; }
mkdir "$release"
tar -xzf "$archive" -C "$release"
chmod -R go-w "$release"
previous=""
if [[ -L "$base/current" ]]; then
  previous=$(readlink -f "$base/current" 2>/dev/null || true)
  [[ "$previous" == "$base/releases/"* && -d "$previous" ]] || { echo 'Current release link is invalid; refusing activation' >&2; exit 1; }
fi
ln -sfn "$release" "$base/current.new"
mv -Tf "$base/current.new" "$base/current"
rollback() {
  if [[ -n "$previous" ]]; then
    ln -sfn "$previous" "$base/current.rollback"
    mv -Tf "$base/current.rollback" "$base/current"
    sudo -n /usr/bin/systemctl restart trupaid.service || true
    echo "Rolled application release back to $previous; database was not changed." >&2
  else
    sudo -n /usr/bin/systemctl stop trupaid.service || true
    echo "No prior release exists. The failed first release remains linked at $release, but the service has been stopped; inspect logs, fix the cause, then restart it. Database was not rolled back." >&2
  fi
}
if ! sudo -n /usr/bin/systemctl restart trupaid.service; then
  rollback
  exit 1
fi
for attempt in $(seq 1 30); do
  if curl --fail --silent http://127.0.0.1:3000/api/ready >/dev/null; then
    if ! sudo -n /usr/bin/systemctl enable trupaid.service; then
      echo 'Service readiness passed but systemd enable failed; restoring previous application release.' >&2
      rollback
      exit 1
    fi
    echo "Release $release_id is ready and enabled for boot"
    exit 0
  fi
  sleep 2
done
echo 'Readiness failed; rolling back application release only.' >&2
rollback
exit 1
