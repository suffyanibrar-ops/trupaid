#!/usr/bin/env bash
set -Eeuo pipefail
root=$(cd "$(dirname "$0")/.." && pwd)
tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT
sandbox="$tmp/opt/trupaid"; data="$tmp/var/lib/trupaid"; etc="$tmp/etc/trupaid"; mock="$tmp/bin"
mkdir -p "$mock" "$sandbox/releases" "$data/backups" "$etc" "$tmp/mockbin"
printf env > "$etc/trupaid.env"; printf 'SQLite payload\0preserve' > "$data/trupaid.sqlite"
printf 'backup one\0preserve' > "$data/backups/one.sqlite"; printf 'backup two\0preserve' > "$data/backups/two.sqlite"
# Isolate production paths and provide controllable systemd/curl test doubles.
sed -e "s|/opt/trupaid|$sandbox|g" -e "s|/var/lib/trupaid|$data|g" -e "s|/etc/trupaid|$etc|g" -e "s|/usr/bin/systemctl|$mock/systemctl|g" -e "s|/usr/bin/curl|$mock/curl|g" "$root/deploy/deploy-release.sh" > "$tmp/deploy.sh"
chmod +x "$tmp/deploy.sh"
cat > "$mock/sudo" <<'MOCK'
#!/usr/bin/env bash
[[ ${1:-} == -n ]] && shift
[[ ${1:-} == -l ]] && exit 0
[[ ${1:-} == "$MOCK_SYSTEMCTL" ]] && shift
"$MOCK_SYSTEMCTL" "$@"
MOCK
cat > "$mock/systemctl" <<'MOCK'
#!/usr/bin/env bash
printf '%s\n' "$*" >> "$MOCK_LOG"
case "$*" in
  'restart trupaid.service') [[ ${FAIL_RESTART:-0} != 1 ]] || exit 1; : > "$SERVICE_ACTIVE" ;;
  'stop trupaid.service') [[ ${FAIL_STOP:-0} != 1 ]] || exit 1; rm -f "$SERVICE_ACTIVE" ;;
  'is-active --quiet trupaid.service') [[ -f "$SERVICE_ACTIVE" ]];;
esac
exit 0
MOCK
cat > "$mock/curl" <<'MOCK'
#!/usr/bin/env bash
[[ ${CURL_READY:-1} == 1 ]]
MOCK
cat > "$mock/sleep" <<'MOCK'
#!/usr/bin/env bash
exit 0
MOCK
chmod +x "$mock"/*
export PATH="$mock:$PATH" MOCK_LOG="$tmp/systemctl.log" MOCK_SYSTEMCTL="$mock/systemctl" SERVICE_ACTIVE="$tmp/active"
ids=(aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb cccccccccccccccccccccccccccccccccccccccc dddddddddddddddddddddddddddddddddddddddd)
make_archive() {
 local id=$1 d="$tmp/tree"
 rm -rf "$d"; mkdir -p "$d/.next/static/chunks" "$d/node_modules/next" "$d/deploy" "$d/public"
 printf 'build\n' > "$d/.next/BUILD_ID"; printf '{}\n' > "$d/.next/routes-manifest.json"; printf '{}\n' > "$d/.next/prerender-manifest.json"
 printf 'asset\n' > "$d/.next/static/chunks/a.js"; printf 'public\n' > "$d/public/a.svg"
 printf '{}\n' > "$d/package.json"; printf '{}\n' > "$d/node_modules/next/package.json"
 cp "$root/deploy/wait-ready.sh" "$d/deploy/wait-ready.sh"; printf '%s\n' "$id" > "$d/.trupaid-release-id"
 tar -czf "$tmp/archive.tgz" -C "$d" .
}
run_id() { local id=$1; cp "$tmp/archive.tgz" "$tmp/input.tgz"; cp "$tmp/deploy.sh" "$tmp/run.sh"; bash "$tmp/run.sh" "$tmp/input.tgz" "$id"; }
release_target() { readlink -f "$sandbox/current" 2>/dev/null || true; }
make_archive "${ids[0]}"; run_id "${ids[0]}"
[[ $(release_target) == "$sandbox/releases/${ids[0]}" && -f "$SERVICE_ACTIVE" ]]
# Valid existing release reuse is non-destructive.
printf keep > "$sandbox/releases/${ids[0]}/keep"; run_id "${ids[0]}"; [[ -f "$sandbox/releases/${ids[0]}/keep" ]]
# Invalid existing path fails closed and is not changed.
mkdir "$sandbox/releases/${ids[1]}"; printf sentinel > "$sandbox/releases/${ids[1]}/untouched"
make_archive "${ids[1]}"; if run_id "${ids[1]}"; then exit 1; fi; [[ -f "$sandbox/releases/${ids[1]}/untouched" ]]
rm "$sandbox/releases/${ids[1]}/untouched"; rmdir "$sandbox/releases/${ids[1]}"
# Extraction failure cleans staging, retry of identical SHA can then succeed.
printf broken > "$tmp/bad.tgz"; cp "$tmp/deploy.sh" "$tmp/bad.sh"
if bash "$tmp/bad.sh" "$tmp/bad.tgz" "${ids[1]}"; then exit 1; fi
[[ -z $(find "$sandbox/releases" -maxdepth 1 -name '.staging-*' -print -quit) ]]
make_archive "${ids[1]}"; run_id "${ids[1]}"
# New service restart and readiness failures restore and verify prior release.
make_archive "${ids[2]}"; export FAIL_RESTART=1
if run_id "${ids[2]}"; then exit 1; fi
[[ $(release_target) == "$sandbox/releases/${ids[1]}" && -f "$SERVICE_ACTIVE" ]]
unset FAIL_RESTART; export CURL_READY=0
if run_id "${ids[3]}"; then exit 1; fi
[[ $(release_target) == "$sandbox/releases/${ids[1]}" && -f "$SERVICE_ACTIVE" ]]
# Previous restart failure leaves recovery journal; next invocation can recover.
export FAIL_RESTART=1
if run_id "${ids[3]}"; then exit 1; fi
[[ -f "$sandbox/.deploy-journal" ]]
unset FAIL_RESTART; export CURL_READY=1
# Retry after recovery failures, using a correctly identified artifact.
make_archive "${ids[3]}"; run_id "${ids[3]}"
# Database and all backups remain byte-identical.
printf 'SQLite payload\0preserve' | cmp - "$data/trupaid.sqlite"
printf 'backup one\0preserve' | cmp - "$data/backups/one.sqlite"
printf 'backup two\0preserve' | cmp - "$data/backups/two.sqlite"
echo 'deployment helper tests passed'
