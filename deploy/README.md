# Hostinger VPS deployment assets

Target: Ubuntu 24.04, Hostinger KVM 2, one Node.js 22 service instance as `deploy`, Nginx on public 80/443, Next.js bound only to `127.0.0.1:3000`, local SQLite only.

## One-time operator provisioning

Do not initialize, overwrite or remove an existing database as part of deployment. First inventory the VPS's current DB and take/verify a protected backup. Provision directories with `deploy` ownership only after the operator confirms data location and backup:

```sh
sudo install -d -o deploy -g deploy -m 0700 /opt/trupaid/releases
sudo install -d -o deploy -g deploy -m 0700 /var/lib/trupaid /var/lib/trupaid/backups
sudo install -d -o root -g root -m 0750 /etc/trupaid
sudo touch /etc/trupaid/trupaid.env  # touch preserves existing contents
sudo chown root:deploy /etc/trupaid/trupaid.env
sudo chmod 0640 /etc/trupaid/trupaid.env
```

Set `/etc/trupaid/trupaid.env` securely with `NODE_ENV=production`, `SQLITE_DATABASE_PATH=/var/lib/trupaid/trupaid.sqlite`, independent `ADMIN_SESSION_SECRET`, and optional verified `TRUSTED_PROXY_HOPS`. For the empty DB, set a strong one-time `ADMIN_BOOTSTRAP_PASSWORD` or production startup will fail closed; remove it after the first admin has changed the bootstrap password. The deploy helper refuses to activate if the DB file or data directory is absent; it does not initialize a fresh production database. Set up a least-privilege sudoers rule allowing `deploy` to run only `/usr/bin/systemctl restart trupaid.service`, `/usr/bin/systemctl stop trupaid.service`, and `/usr/bin/systemctl enable trupaid.service` without a password; the helper preflights those exact commands, enables the unit for boot only after readiness succeeds, and uses stop to contain a failed first release. Example rule (validate with `visudo`):

```sudoers
deploy ALL=(root) NOPASSWD: /usr/bin/systemctl restart trupaid.service, /usr/bin/systemctl stop trupaid.service, /usr/bin/systemctl enable trupaid.service
``` Install Node 22 system-wide at `/usr/local/bin/node` or `/usr/bin/node` (the unit uses a fixed PATH and `ProtectHome=true`, so an interactive-only NVM installation under `/home/deploy` is not sufficient); verify the `deploy` account can run `node --version`. Install Nginx, TLS certificates and firewall rules using the operator's approved method.

Install the current `trupaid.service` as `/etc/systemd/system/trupaid.service` and run `sudo systemctl daemon-reload`. Install `nginx-trupaid.conf` as an Nginx site and validate/enable the site. The release helper enables `trupaid.service` for boot only after its first successful readiness check. Ensure ports 80/443 are public while 3000 is not. The systemd unit runs `deploy/wait-ready.sh` as `ExecStartPost`, so systemd does not report a successful start until `/api/ready` confirms migrations and database integrity; a startup/readiness failure is bounded by the start limit and is surfaced to the release helper. Nginx explicitly replaces forwarded headers; only set `TRUSTED_PROXY_HOPS=1` after verifying the final ingress chain. Configure TLS and canonical `server_name`/redirects for the actual domain before public traffic. No DNS is changed by these files.

## Release process

GitHub Actions deploys only commits on `main`, gated by the GitHub `production` Environment (configure required reviewers). It expects secrets `VPS_HOST`, `VPS_USER`, `VPS_SSH_KEY`, and pinned `VPS_KNOWN_HOSTS`; names could not be verified through this integration. Use a dedicated restricted SSH key and pinned host keys. The workflow packages a built release, then the remote helper installs it under `/opt/trupaid/releases/<commit>` and switches `/opt/trupaid/current`. On restart/readiness failure, it switches back to the prior application release only. It never migrates data backward, restores a DB, or removes backups. Keep release cleanup manual until retention and rollback history are reviewed.

Deployment automation is prepared, not executed here. The release helper serializes deployment execution with `/opt/trupaid/.deploy.lock`; the workflow uses a unique, mode-0700 upload directory per attempt. Uploads occur before the helper takes its VPS lock, so the unique upload directory isolates the archive/helper pair while the flock serializes staging through rollback. The helper records a recovery journal before switching `current`, removes abandoned staging/link artifacts under the lock, and recovers to the journaled prior release on the next run. SIGTERM/SIGINT attempt immediate recovery; SIGKILL, power loss, or host failure cannot run traps/cleanup, so recovery happens on the next helper invocation. A failed rollback deliberately retains the journal and blocks a new activation until recovery succeeds. Application rollback does not revert SQLite migrations. Before enabling automation, validate secret names, environment reviewers, SSH restrictions, sudoers scope, Nginx/TLS, firewall, storage ownership, a real VPS backup/restore drill, and persistence over a controlled service restart. CI's tmpfs/temporary DB is not evidence of production durability.
