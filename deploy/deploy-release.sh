#!/usr/bin/env bash
set -Eeuo pipefail

archive=${1:?archive path required}
release_id=${2:?release id required}
[[ "$release_id" =~ ^[A-Fa-f0-9]{40}$ ]] || { echo 'invalid commit release id' >&2; exit 2; }
base=/opt/trupaid
releases="$base/releases"
release="$releases/$release_id"
staging=''
link_tmp=''
archive_owned=1
script_owned=1
previous=''
activated=0
recovering=0

cleanup() {
  local status=$?
  [[ -z "$staging" ]] || rm -rf -- "$staging"
  [[ -z "$link_tmp" ]] || rm -f -- "$link_tmp"
  (( archive_owned == 0 )) || rm -f -- "$archive"
  (( script_owned == 0 )) || rm -f -- "$0"
  return "$status"
}
on_signal() {
  local sig=$1
  trap - INT TERM
  echo "Interrupted by $sig; attempting safe application recovery." >&2
  if (( activated )); then recover_previous "$previous" || echo 'RECOVERY FAILED after signal; inspect current symlink and systemd state before retry.' >&2; fi
  exit 130
}
trap cleanup EXIT
trap 'on_signal INT' INT
trap 'on_signal TERM' TERM

[[ -f /etc/trupaid/trupaid.env ]] || { echo 'Missing /etc/trupaid/trupaid.env' >&2; exit 1; }
[[ -d /var/lib/trupaid && -w /var/lib/trupaid && -d /var/lib/trupaid/backups && -w /var/lib/trupaid/backups && -f /var/lib/trupaid/trupaid.sqlite ]] || { echo 'Persistent database or backup storage is unavailable' >&2; exit 1; }
[[ -x /usr/bin/curl ]] || { echo 'Required /usr/bin/curl is unavailable' >&2; exit 1; }
sudo -n -l /usr/bin/systemctl restart trupaid.service >/dev/null 2>&1 && sudo -n -l /usr/bin/systemctl stop trupaid.service >/dev/null 2>&1 && sudo -n -l /usr/bin/systemctl enable trupaid.service >/dev/null 2>&1 || { echo 'deploy lacks required narrowly-scoped systemctl permissions' >&2; exit 1; }
mkdir -p "$releases"
exec 9>"$base/.deploy.lock"
flock -n 9 || { echo 'Another deployment is in progress' >&2; exit 1; }

valid_release() {
  local dir=$1 expected=$2
  [[ -d "$dir" && -s "$dir/.next/BUILD_ID" && -f "$dir/package.json" \
    && -f "$dir/node_modules/next/package.json" && -f "$dir/deploy/wait-ready.sh" \
    && -s "$dir/.next/routes-manifest.json" && -s "$dir/.next/prerender-manifest.json" \
    && -d "$dir/.next/static" && -n "$(find "$dir/.next/static" -type f -size +0c -print -quit)" \
    && -d "$dir/public" && -n "$(find "$dir/public" -type f -size +0c -print -quit)" \
    && -s "$dir/.trupaid-release-id" && "$(cat "$dir/.trupaid-release-id")" == "$expected" ]]
}
wait_ready() {
  local n
  for n in $(seq 1 30); do
    if /usr/bin/curl --fail --silent --show-error --max-time 2 http://127.0.0.1:3000/api/ready >/dev/null; then return 0; fi
    sleep 2
  done
  return 1
}
set_current() {
  local target=$1
  link_tmp=$(mktemp "$base/.current-link.XXXXXX")
  rm -f -- "$link_tmp"
  ln -s "$target" "$link_tmp"
  mv -Tf "$link_tmp" "$base/current"
  link_tmp=''
  [[ "$(readlink -f "$base/current")" == "$target" ]]
}
recover_previous() {
  local id=$1
  if [[ "$id" == NONE ]]; then
    if ! sudo -n /usr/bin/systemctl stop trupaid.service; then echo 'Recovery failed: systemctl stop failed.' >&2; return 1; fi
    if /usr/bin/systemctl is-active --quiet trupaid.service; then echo 'Recovery failed: service remains active after stop.' >&2; return 1; fi
    return 0
  fi
  local target="$releases/$id"
  if ! valid_release "$target" "$id"; then echo "Recovery failed: prior release $id is invalid." >&2; return 1; fi
  if ! set_current "$target"; then echo 'Recovery failed: could not restore current symlink.' >&2; return 1; fi
  if ! sudo -n /usr/bin/systemctl restart trupaid.service; then echo 'Recovery failed: previous-release systemctl restart failed.' >&2; return 1; fi
  if ! wait_ready; then echo 'Recovery failed: previous release did not become ready.' >&2; return 1; fi
  [[ "$(readlink -f "$base/current")" == "$target" ]] || { echo 'Recovery failed: current target verification failed.' >&2; return 1; }
}
write_journal() {
  local old=$1 new=$2 tmp
  tmp=$(mktemp "$base/.deploy-journal.XXXXXX")
  printf '%s\n%s\n' "$old" "$new" > "$tmp"
  chmod 600 "$tmp"
  mv -Tf "$tmp" "$base/.deploy-journal"
}

# Recover any transaction left by SIGKILL/host failure before attempting a new one.
if [[ -f "$base/.deploy-journal" ]]; then
  mapfile -t journal < "$base/.deploy-journal"
  [[ ${#journal[@]} -eq 2 && "${journal[0]}" =~ ^(NONE|[A-Fa-f0-9]{40})$ && "${journal[1]}" =~ ^[A-Fa-f0-9]{40}$ ]] || { echo 'Invalid deployment recovery journal; manual recovery required.' >&2; exit 1; }
  echo "Recovering interrupted deployment to prior release ${journal[0]}" >&2
  recover_previous "${journal[0]}" || { echo 'Prior deployment recovery failed; refusing new activation.' >&2; exit 1; }
  rm -f -- "$base/.deploy-journal"
fi
# Abandoned staging dirs and generated symlinks are safe to remove under the lock.
find "$releases" -mindepth 1 -maxdepth 1 -type d -name '.staging-*' -exec rm -rf -- {} +
find "$base" -mindepth 1 -maxdepth 1 -type l \( -name '.current-link.*' -o -name '.current-rollback.*' \) -delete

if [[ -e "$release" || -L "$release" ]]; then
  valid_release "$release" "$release_id" || { echo "Existing release $release_id is invalid; refusing to overwrite it" >&2; exit 1; }
else
  staging=$(mktemp -d "$releases/.staging-${release_id}.XXXXXX")
  tar -xzf "$archive" -C "$staging"
  chmod -R go-w "$staging"
  valid_release "$staging" "$release_id" || { echo 'Extracted release validation failed' >&2; exit 1; }
  [[ ! -e "$release" && ! -L "$release" ]] || { echo 'Release path appeared during staging.' >&2; exit 1; }
  mv -T -- "$staging" "$release"
  staging=''
fi

previous=NONE
if [[ -L "$base/current" ]]; then
  previous=$(basename "$(readlink -f "$base/current" 2>/dev/null || true)")
  [[ "$previous" =~ ^[A-Fa-f0-9]{40}$ ]] && valid_release "$releases/$previous" "$previous" || { echo 'Current release is not a valid identified release.' >&2; exit 1; }
fi
write_journal "$previous" "$release_id"
set_current "$release"
activated=1

rollback_or_fail() {
  local original=$1
  if recover_previous "$previous"; then
    rm -f -- "$base/.deploy-journal"
    echo "Deployment failed; verified recovery to $previous completed. Original failure: $original" >&2
  else
    echo "DEPLOYMENT AND RECOVERY FAILED. Original failure: $original. Journal retained at $base/.deploy-journal; inspect service and current target before retry." >&2
  fi
  return 1
}
if ! sudo -n /usr/bin/systemctl restart trupaid.service; then rollback_or_fail 'new release systemctl restart failed'; exit 1; fi
if ! wait_ready; then rollback_or_fail 'new release readiness failed'; exit 1; fi
if ! sudo -n /usr/bin/systemctl enable trupaid.service; then rollback_or_fail 'systemctl enable failed'; exit 1; fi
[[ "$(readlink -f "$base/current")" == "$release" ]] || { rollback_or_fail 'current target verification failed'; exit 1; }
rm -f -- "$base/.deploy-journal"
activated=0
echo "Release $release_id is ready and enabled for boot"
