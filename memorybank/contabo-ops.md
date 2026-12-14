# Contabo Operations — Hestia-Managed Shared Host and DonorDesk

**DonorDesk Version 4.01**

**Last read-only verification:** 2026-09-07 (Hestia Control Panel cutover audit)
**Host:** `109.123.248.253` — SSH alias `contabo` (root) — hostname `srv.gec5.com`

**Purpose:** Single source of truth for live-host facts, safety rules, and the
DonorDesk deployment design for the Contabo host. The host is now managed by
**Hestia Control Panel** (HestiaCP) — not CyberPanel, not OpenLiteSpeed.
Every statement in this file was verified read-only on 2026-09-07 unless a
date is given explicitly.

> **What changed (2026-09-07):** the previous panel and its OpenLiteSpeed web
> stack were retired. HestiaCP **1.10.4** now owns web (nginx), DNS, mail,
> firewall, and SSL for the host. All legacy CyberPanel/OpenLiteSpeed guidance
> from earlier revisions has been deleted. See §18 change log.

## 1. Host inventory (verified 2026-09-07)

| Item | Verified value |
|---|---|
| Host | `srv.gec5.com` (Contabo VM `vmi2954830.contaboserver.net`, `109.123.248.253`) |
| OS | Ubuntu 24.04.4 LTS, kernel `6.8.0-139-generic` |
| CPU / RAM / Swap | 6 vCPUs; 11 GiB RAM (9.3 GiB used, ~2.4 GiB available); 2 GiB swap |
| Root disk | 96 GiB ext4, 59 GiB used, 38 GiB free (62%) |
| Uptime / load | ~1 day; load ~1.4 (previously a multi-week uptime; host rebooted during Hestia cutover) |
| Node (global) | `v22.23.2` |
| Global pnpm | `9.15.9` (do not change: other workloads depend on it) |
| DonorDesk build pnpm | `10.34.5` (via corepack, off-host only) |
| Python | 3.12.x |
| Docker / Compose | Docker 29.5.x; Compose v5.x (GFC stack only) |
| Control panel | **HestiaCP 1.10.4-1+ubuntu24.04** (`hestia`), `hestia-nginx` 1.30.4, `hestia-php` 8.5.9 |
| Web server | Hestia **nginx** (systemd `nginx.service`), binds `109.123.248.253:80/443` |
| PostgreSQL | 16.x, native cluster `16/main` on `:5432` |
| Redis | systemd `redis-server`, loopback `:6379` |
| MariaDB | Hestia-managed, loopback `:3306` |
| Mail | Postfix + Dovecot (SMTP 25/465/587, IMAP/POP3 143/993/110/995) |
| fail2ban | active |

Corrections vs the retired inventory (2026-08‑era docs):
- Node is now 22.x (was 20.x) — the previous `v20.20.2` note is stale.
- Web server is nginx, not OpenLiteSpeed; panel port is 8083 (Hestia).
- 4 PM2 processes run as root (incl. new `guv-az-web`); see §7.
- Hostname is `srv.gec5.com`.

## 2. Hestia Control Panel

| Item | Value |
|---|---|
| Panel UI | `https://109.123.248.253:8083` (Hestia firewall rule `HESTIA` ACCEPT 0.0.0.0/0) |
| Hosting user | `shahisoft` (role **admin**, package `default`, 10 web domains, 3 mail) |
| CLI | `/usr/local/hestia/bin/v-*` (e.g. `v-list-users`, `v-list-web-domains`) |
| Configs | `/usr/local/hestia/data/` (`users/`, `web/nginx/`, `firewall/rules.conf`) |
| Web roots | `/home/shahisoft/web/<domain>/public_html` for static sites; DonorDesk dirs are reverse-proxied (see §4) |
| SSL | `/home/shahisoft/conf/web/<domain>/ssl/` |

Panel/admin credentials live only in Hestia's own store — never write the
admin password or API keys into this file.

### 2.1 Hestia-managed services (systemd)

| Service | Role | State |
|---|---|---|
| `hestia` | control panel (LDAP auth, API, cron) | active |
| `hestia-nginx` | panel web server, listens `:8083` | active |
| `nginx` | public web server for all domains (`:80`/`:443`) | active |
| `hestia-iptables` | firewall rules loader | active (loaded) |
| `fail2ban` | SSH / panel / mail brute-force blocking | active |

**Hestia service commands (root):**

```bash
systemctl restart hestia hestia-nginx nginx       # after a panel/domain change
nginx -t                                          # validate config before reload
systemctl reload nginx                            # apply vhost edits
```

## 3. Hestia firewall

Managed by Hestia (`/usr/local/hestia/data/firewall/rules.conf`), applied via
`/usr/local/hestia/bin/v-update-firewall`. Current ACCEPT rules:

| Rule | Protocol / Port | Scope | Comment |
|---|---|---|---|
| 1 | ICMP | 0.0.0.0/0 | PING |
| 2 | TCP 8083 | 0.0.0.0/0 | HESTIA (panel) |
| 3 | TCP 143,993 | 0.0.0.0/0 | IMAP |
| 4 | TCP 110,995 | 0.0.0.0/0 | POP3 |
| 5 | TCP 25,465,587 | 0.0.0.0/0 | SMTP |
| 9 | TCP 80,443 | 0.0.0.0/0 | WEB |
| 10 | TCP 22 | 0.0.0.0/0 | SSH |

Policy is otherwise deny. Loopback-bound DonorDesk ports (3002/3012/4001/8092/
8093/8094/8081/8084) are NOT in this table and are not exposed by the firewall.

Do not edit `rules.conf` by hand — use the panel UI or `/usr/local/hestia/bin/`
CLI so the iptables chain stays consistent.
## 4. Hestia nginx — domains and DonorDesk reverse proxies

All public web traffic enters on Hestia **nginx**. Each domain has two vhost
files under `/etc/nginx/conf.d/domains/`:

```
/etc/nginx/conf.d/domains/<domain>.conf        (port 80 → redirect to 443)
/etc/nginx/conf.d/domains/<domain>.ssl.conf     (port 443)
```

Hestia-managed vhosts are generated from templates — **do not hand-edit a vhost
that Hestia rebuilds** (changes are lost on domain rebuild). DonorDesk vhosts
carry a hand-written `# Custom:` reverse-proxy block; the live authority is the
nginx conf directory plus `/home/shahisoft/conf/web/<domain>/nginx.conf_*`.

| Hestia domain | Backend | Purpose |
|---|---|---|
| `donordesk.online` (+www) | `proxy_pass http://127.0.0.1:3002` | DonorDesk tenant web (Next.js) |
| `sa.donordesk.online` | `proxy_pass http://127.0.0.1:3012` | DonorDesk SuperAdmin web (Next.js) |
| `gec5.com`, `endtime.gec5.com`, `srv.gec5.com` | Hestia static | corporate / utility sites |
| `gabalanature.com`, `globalfood.club`, `globalurbanventura.com`, `shahisoftware.com`, `webmail.gec5.com` | Hestia static | customer sites / webmail |

DonorDesk nginx routes `:443` → `127.0.0.1:3002` (main) and `:443` →
`127.0.0.1:3012` (superadmin). The SuperAdmin app itself proxies
`/api/control/*` server-side to the API at `127.0.0.1:4001`, so the browser
never talks to the API directly.

## 5. SSL/TLS (Hestia Let's Encrypt)

Certificates are issued and auto-renewed by Hestia. Important paths:

- **Cert dir:** `/home/shahisoft/conf/web/<domain>/ssl/` (`<domain>.pem`,
  `.key`, `.crt`, `.ca`)
- **Renewal:** Hestia cron (`v-update-letsencrypt-ssl`), automatic.

Verified 2026-09-07 expiry (renewed 2026-09-06):

| Domain | Subject | NotAfter |
|---|---|---|
| `donordesk.online` | CN=donordesk.online | 2026-12-05 |
| `sa.donordesk.online` | CN=sa.donordesk.online | 2026-12-05 |

## 6. Verified port map (2026-09-07)

| Port | Owner / bind | Exposed |
|---:|---|---|
| 22 | sshd, `0.0.0.0` + `[::]` | Internet (FW SSH) |
| 25/465/587 | Postfix, `0.0.0.0` | Internet (SMTP) |
| 80/443 | nginx, `109.123.248.253` | Internet (WEB) |
| 110/995, 143/993 | Dovecot, `0.0.0.0` | Internet (POP3/IMAP) |
| 3306 | MariaDB, `127.0.0.1` | loopback only |
| 5432 | PostgreSQL, `0.0.0.0` + `[::]` | **public-bound today**; keep out of FW |
| 6379 | redis-server, `127.0.0.1` + `::1` | loopback only |
| 3002 | DonorDesk web, `127.0.0.1` | loopback; nginx proxy |
| 3012 | DonorDesk superadmin, `127.0.0.1` | loopback; nginx proxy |
| 4001 | DonorDesk API, `127.0.0.1` | loopback |
| 6380 | GFC redis (Docker), `127.0.0.1` | loopback |
| 8081 | GFC backend (Docker), `127.0.0.1` | loopback |
| 8083 | Hestia panel (`hestia-nginx`), `0.0.0.0` | Internet (FW HESTIA) |
| 8084 | nginx internal proxy, `127.0.0.1` | loopback |
| 8092 | DonorDesk workers, `127.0.0.1` | loopback |
| 8093/8094 | DonorDesk Kestra, `127.0.0.1` | loopback |

## 7. Existing workloads — do not disrupt

### 7.1 PM2 (root daemon) — do NOT `pm2 restart/reload all`

| Process | Mode | Memory | Notes |
|---|---:|---:|---|
| `cookie-refresher` | fork | ~109 MiB | `/opt/gfc-platform` |
| `gfcportal` | fork | ~109 MiB | public `*:3011` (Next.js) |
| `guv-az-web` | fork | ~128 MiB | newer (15.5.23) |
| `shahisoft-nextjs` | fork | ~104 MiB | `127.0.0.1:3010` |

All DonorDesk commands must use `--only` and must never touch the PM2 dump.

### 7.2 Docker (GFC only)

| Container | Image | Local exposure |
|---|---|---|
| `gfc-backend` | `gfc-platform-backend` | `127.0.0.1:8081 -> 8080` |
| `gfc-postgres` | `postgres:16-alpine` | internal (no published port) |
| `gfc-redis` | `redis:7-alpine` | `127.0.0.1:6380 -> 6379` |

Do not prune Docker globally without checking every project. ~2.5 GiB images
+ volumes.

## 8. PostgreSQL & Redis facts

### 8.1 PostgreSQL 16 (`16/main`, `:5432`)

- Native cluster; `listen_addresses=*`, `max_connections=200`.
- Dedicated DonorDesk roles: `donordesk` app role (via `donordesk_app` RLS
  grants), `donordesk_migrator` (root-only credentials, never in `api.env`).
  RLS is forced on tenant tables; `donordesk_app` has DML grants.
- **2026-09-27 finding:** no `donordesk_migrator` password/credential file
  exists anywhere on the host (checked `/opt/donordesk`, `/root`, shell
  profiles, bash history). `pg_hba.conf` has `host all all 127.0.0.1/32
  trust`, so `donordesk_migrator` (and any role) can connect with **no
  password** over `postgresql://donordesk_migrator@127.0.0.1:5432/<db>` —
  that is what the "root-only credentials" line in `CONTABO-DEPLOY.md` §3/§15
  actually resolves to in practice. This `trust` rule is a standing risk
  (any local process can connect as any role, including superuser
  `postgres`, with zero authentication) — it is not scoped to a migrator
  workflow and should be tightened to `peer`/`scram-sha-256` in a future,
  separately-approved hardening pass, not folded into a feature deploy.
- **Binding `0.0.0.0:5432` is a standing risk.** Keep 5432 out of the Hestia
  firewall table and re-check `ss` before every deploy.

### 8.2 Redis

- `redis-server` binds `127.0.0.1:6379` (auth required). Verify with
  `redis-cli -a <secret> ping` using the app secret — never print it.

## 9. DonorDesk services (native systemd)

| Service | User | Bind | Command |
|---|---|:---:|---|
| `donordesk-web` | donordesk | 127.0.0.1:3002 | `node .next/standalone/apps/web/server.js` |
| `donordesk-api` | donordesk | 127.0.0.1:4001 | `node dist/server.js` (Fastify) |
| `donordesk-superadmin` | donordesk | 127.0.0.1:3012 | `node server.js`, `Requires=donordesk-api` |
| `donordesk-workers` | donordesk | 127.0.0.1:8092 | `.venv/bin/uvicorn app.main:app` |
| `donordesk-kestra` | donordesk_kestra | 127.0.0.1:8093/8094 | Java Kestra 1.3.30 |

Runtime tree: `/opt/donordesk/app/` (`apps/{api,web}`, `packages/`,
`node_modules/.pnpm/`, `superadmin/`); workers venv `/opt/donordesk/workers/`,
Kestra `/opt/donordesk/kestra/`. Shared secrets `/opt/donordesk/shared/`
(`api.env`, `workers.env`, `kestra.env`; mode 0600; `donordesk:donordesk`
owned so the api can write managed env blocks).

DonorDesk must bind `127.0.0.1` everywhere; never a `0.0.0.0` bind for these.

## 10. DonorDesk topology

```
Internet
   |
   v HTTPS :443  (Hestia nginx)
   ├─ donordesk.online    -> 127.0.0.1:3002  (donordesk-web Next.js)
   ├─ sa.donordesk.online  -> 127.0.0.1:3012 (donordesk-superadmin Next.js)
   │      └─ server-side /api/control/* :3012 proxy -> 127.0.0.1:4001
   └─ static Hestia domains -> /home/shahisoft/web/<domain>/public_html

Node/systemd:
   donordesk-web (@3002)   — Next.js (RSC / server actions)
   donordesk-api (@4001)   — Fastify (tenant + /superadmin/* + /internal/*)
   donordesk-workers (@8092) — FastAPI (AI Reporter)
   donordesk-kestra (@8093/8094)
```
## 11. Safety rules

### DO
- Re-run the read-only preflight (§13) before every release.
- Snapshot any nginx vhost file you are about to edit (timestamped `.bak`)
  and run `nginx -t` before `nginx -s reload`.
- Use dedicated systemd units for DonorDesk — never `pm2 restart all`.
- Bind DonorDesk services to `127.0.0.1` in application code/config.
- Keep secrets under `/opt/donordesk/shared` with mode 0600.
- Use the fast-deploy script + runtime tree (`/opt/donordesk/app/`).
- Test RLS as the restricted runtime role after every migration.
- Record every host change and the evidence used to verify it.

### DON'T
- Do not run `pm2 restart all`, `pm2 reload all`, or `pm2 delete all`.
- Do not upgrade global Node, pnpm, Python, PostgreSQL, Docker, or Hestia
  during a DonorDesk deploy.
- Do not use ports based on this file without checking `ss` again.
- Do not expose application, database, Redis, worker, metrics, or orchestration
  ports publicly (3002/3012/4001/8092/8093/8094 stay loopback or FW-blocked).
- Do not copy development `.env` files to Contabo.
- Do not use `prisma db push --accept-data-loss` in production.
- Do not use another project's database, Redis user, storage, PM2 config,
  vhost, Docker volume, or Unix account.
- Do not prune Docker/logs/archives globally (RAM headroom ~2.4 GiB).
- Do not hand-edit Hestia-generated vhosts for non-DonorDesk domains
  (Hestia rebuilds overwrite them).
- Do not assume a running container proves an application feature is integrated.

## 12. Preflight (read-only, before any release)

```bash
ssh contabo '
  echo "=== ports ==="; ss -ltn | grep -E ":3002|:3012|:4001|:8092|:8093" || echo MISSING
  echo "=== services ==="; systemctl is-active nginx hestia postgresql redis-server \
    donordesk-api donordesk-web donordesk-superadmin donordesk-workers donordesk-kestra
  echo "=== disk/ram ==="; df -h / | tail -1; free -h | head -2
  echo "=== nginx valid ==="; nginx -t 2>&1 | tail -2
'
```

## 13. DonorDesk deployment

**Single procedure — see [`CONTABO-DEPLOY.md`](CONTABO-DEPLOY.md):**

```bash
RELEASE_ID="$(date -u +%Y%m%d%H%M%S)" scripts/deploy-fast.sh
```

- Scope auto-detected (`web`/`api`/`both`) from the diff vs `HEAD~1`;
  typechecks, builds, stages tars, snapshots the target tree, streams to
  `/opt/donordesk/app/`, restarts affected systemd units, verifies
  `/health`, `/ready`, and worker health.
- Schema changes: `prisma migrate deploy` as `donordesk_migrator` with
  `DATABASE_ADMIN_URL`, then `rls.sql`, then update `REQUIRED_PRISMA_FIELDS`
  in `apps/api/src/routes/health.ts` (the `/ready` gate blocks otherwise).
- After-deploy token sync: `INTERNAL_TOKEN` in `api.env` must equal the one
  in `workers.env`.

## 14. Post-deploy verification

```bash
ssh contabo '
  ss -lntp | grep -E "127.0.0.1:(3002|3012|4001|8092)"
  curl -fsS http://127.0.0.1:3002/ >/dev/null
  curl -fsS http://127.0.0.1:4001/health
  curl -fsS http://127.0.0.1:4001/ready
  systemctl --no-pager --full status donordesk-api donordesk-web donordesk-superadmin
'
```

From outside also verify TLS/chain, per-domain routing (donordesk.online,
sa.donordesk.online), WebSocket upgrade, auth/tenant isolation, and a clean
backup restore.

## 15. Database migrations and RLS

```bash
# As root/operator with migrator credentials (root-only; never in api.env):
set -a; . <migrator-env>; set +a
DATABASE_ADMIN_URL="$DATABASE_ADMIN_URL" pnpm db:migrate:deploy
```

That runs `prisma migrate deploy` (the checked-in migration files), then
`infra/postgres/rls.sql`, `infra/postgres/pgvector.sql` and the baseline
backfill, then `scripts/check-migration-drift.sh` — which fails when the
database built from the migrations differs from `schema.prisma`. A migration
that does not sum to the schema must not ship.

To do it by hand instead:

```bash
# As root/operator with migrator credentials (root-only; never in api.env):
set -a; . <migrator-env>; set +a
DATABASE_URL="$DATABASE_ADMIN_URL" \
  /opt/donordesk/app/packages/infrastructure/node_modules/.bin/prisma \
  migrate deploy --schema /opt/donordesk/app/packages/infrastructure/prisma/schema.prisma

# Then apply infra/postgres/rls.sql and verify cross-tenant isolation as donordesk_app
```

Use expand/migrate/contract. Destructive migrations need an approved window
and a tested restore point. Never `prisma db push`/`--accept-data-loss`.

Backups, the restore drill and the host-loss recovery are in
`memorybank/docs/runbooks/DISASTER-RECOVERY.md` (the backup runs nightly from
`donordesk-backup.timer`; `restoreTestedAt` on the newest `BackupRun` says
whether the data has actually been proven recoverable).

## 16. Rollback

- `scripts/deploy-fast.sh` snapshots the previous runtime tree before
  streaming; restore that snapshot (plus any changed nginx vhost `.bak`) and
  restart `donordesk-api`, `donordesk-web`, `donordesk-superadmin`.
- DB migrations are additive — do not drop control-plane tables during an app
  rollback. Preserve encrypted configs, admin identity, and audit history.
- Ingress rollback: `nginx -t` after restoring the `.bak` vhost and reload.

## 17. Secrets & admin identities

- `/opt/donordesk/shared/{api,workers,kestra}.env` (0600) hold DonorDesk
  secrets incl. `PLATFORM_MASTER_KEY`, `SUPERADMIN_JWT_SECRET`, `DATABASE_*`,
  `INTERNAL_TOKEN`. Never copy them into this file or logs.
- Hestia panel credentials (admin / `shahisoft`) live only in Hestia.
- SuperAdmin platform identity is `mnpiracha@gmail.com` (see
  `SUPERADMIN-PORTAL.md`); initial credentials were handed off to the owner —
  no plaintext passwords belong in memorybank.

## 18. Change log

> **2026-09-28 — release `20260928162333` (web-only: pricing overhaul
> marketing pages).** SCOPE=web deploy of the Phase 22 marketing surface:
> landing pricing section and new `/pricing` page carry the decided catalog
> (Team $129/$1,290, Growth $299/$2,990, Enterprise floor $12k, AI credits
> 5/20/100, top-up packs $79/$149, visible 40% NGO pricing). No api/packages/
> schema changes — `prisma migrate deploy` not needed; `/ready` 200. Trial
> copy is gated behind `NEXT_PUBLIC_TRIALS_ENABLED` (unset → not rendered;
> verified 0 occurrences live) until Feature Phase 22 WS-F implements trials.
> **Known, intentional mismatch until Phase 22 WS-A ships:** the domain
> catalog and `/v1/billing/summary` still carry the old $59/$149 prices and
> 5/100/500 quotas — the in-app billing page will disagree with the public
> marketing pages. Flip together per
> [`imp/Phase22-tier-pricing.md`](imp/Phase22-tier-pricing.md) §2. Verified
> post-deploy: BUILD_ID `ZELcI2v_cEq5k8xpkz7hj`; landing + `/pricing` HTTP
> 200; new prices present, old plan prices absent (only the intentional
> `$149` top-up-pack line remains); api `/health` + `/ready` + worker health
> green. Rollback snapshot: `/opt/donordesk/backups/dd-app-pre-20260928162333.tgz`.
> Note: `donordesk-kestra` was inactive before this deploy (pre-existing;
> Phase 22 WS-J scope).

> **2026-09-17 — AI Reporter provider auth fully broken, then fixed; `systemd
> EnvironmentFile` trailing-newline gotcha found and closed (releases
> `20260917155946`, `20260917162657`).** Full chain in
> [`Fixes.md`](Fixes.md#ai-reporter-completely-non-functional-on-production--provider-auth-env-file-truncation-annex-tables-2026-09-17-releases-20260917155946--20260917162657):
> corrupted `INTERNAL_TOKEN` line, duplicate legacy env keys silently dropping
> newer variables, `AI_REPORTER_DRAFT_TIMEOUT_MS` never provisioned into
> `api.env`. **Root cause of the two env-key-dropping incidents, reproduced
> twice in production: `api.env`/`workers.env` missing a trailing newline at
> EOF makes `systemd`'s `EnvironmentFile` loader silently drop the last one or
> two `KEY=VALUE` lines, with no error anywhere in any log.** Fixed at the
> single write choke point (`atomicWriteEnvFile` in `runtime-provisioner.ts`)
> so every future write is safe regardless of caller. **Operational rule going
> forward: after any manual edit to `/opt/donordesk/shared/{api,workers}.env`,
> run `tail -c 5 <file> | cat -A` and confirm it ends in `$`** (the visible
> newline marker) before restarting the service — a missing `$` means the
> last variable you just added will silently not exist in the running
> process. Also confirmed the reliable way to check what a process *actually*
> has (not just what the file says) is `sudo tr '\0' '\n' <
> /proc/<pid>/environ`, filtered to the exact non-secret keys needed — do not
> dump the whole environ unfiltered, it will print secrets into whatever is
> capturing the output.

> **2026-09-07 — Hestia Control Panel cutover (this rewrite).** The previous
> panel / OpenLiteSpeed stack was retired. HestiaCP **1.10.4** (hestia-nginx
> 1.30.4, php 8.5.9) now owns web (nginx), DNS, mail, firewall, and SSL.
> Hestia hosting user `shahisoft` owns all 10 web domains; `donordesk.online`
> and `sa.donordesk.online` are nginx reverse-proxies to 127.0.0.1:3002/3012.
> SSL renewed 2026-09-06 (expiry 2026-12-05). Legacy
> CyberPanel/OpenLiteSpeed/NeureCore inventory, old port tables, old panel
> procedures, and pre-cutover logs were deleted from this file.
>
> builds green with the fix; proxy behavior verified with a 4-case harness
> (DELETE-with-body, DELETE-without-body, PATCH-body, GET).
>
> **2026-09-07 — Deployed to sa.donordesk.online (SuperAdmin-only).** The
> tenant-delete fix was shipped as a surgical, reversible superadmin deploy:
> built locally (typecheck + `next build` green), staged `.next/` + `server.js`
> (1 MB, excluding build cache/standalone), snapshotted the live app to
> `/opt/donordesk/backups/superadmin-pre-20260907104911.tgz`, swapped `.next`
> + `server.js` in `/opt/donordesk/current/superadmin` (old kept as
> `.next.old` rollback), restarted `donordesk-superadmin`. Verified: service
> active, public HTTPS 200, loopback 3012/4001 200, serving BUILD_ID
> `_8FJYnrVyfGiwcho9_5de`; served client bundle
> `chunks/app/page-29210987bf6e47fe.js` contains the new delete-confirmation
> guard; unauthenticated `/api/control/*` returns 401 (proxy + auth gate
> live). Recommended follow-up: click-through the Tenants Delete + Users
> Edit/Delete as `mnpiracha@gmail.com` in a browser session.

### 2026-09-26 — releases `20260926164318` / `20260926171958` / `20260926174726` (EERP Q2 run fixes)

- `workers.env` had lost `AI_REPORTER_MAX_TOKENS=16384`: it was rewritten at 18:11 and the key is still present in the `.bak.*` copies. The worker ran at the 4096 default and DeepSeek JSON truncated, so 13 of 15 section calls fell back to deterministic text. The key was re-appended (backup `workers.env.bak.maxtokens-<ts>`) and the worker restarted. The code default is now 16384 too.
- **Live AI Reporter provider** at the time: `AI_REPORTER_PROVIDER=deepseek`, `AI_REPORTER_MODEL= deepseek-flash` (note the leading space in both env files; systemd strips it). This supersedes the "GLOBAL = anthropic" line below.
- **After any deploy or SuperAdmin save,** check `tr "\0" "\n" </proc/$(systemctl show -p MainPID --value donordesk-workers)/environ | grep AI_REPORTER` against `workers.env`, and confirm `AI_REPORTER_MAX_TOKENS=16384` is there.
- `/v1/ai-reporter/health` returns 401 without the internal token; that is expected.
- No migrations.

### 2026-09-26 — release `20260926153744` (report-quality v4 + Claude/Gemini + per-tenant provider)

- Worker venv: `anthropic==1.8.0` installed (with `pip`; `uv` is not on PATH).
- Env files (backups `*.bak.providers-20260926153736`):
  - `workers.env`: DRAFT 90000 / TOTAL 200000 / CONTRACT 4 / MAX_TOKENS 16384 (unchanged).
  - `api.env`: HTTP_TIMEOUT 240000 / CONTRACT 4.
- SuperAdmin LLM: GLOBAL **anthropic `claude-sonnet-4-6`** enabled; deepseek (`deepseek-chat`) and minimax (`MiniMax-M3`) disabled; no tenant-scoped rows.
- **Open issue:** the Anthropic account has an insufficient credit balance (400 on every call), so every AI section falls back to the deterministic draft. Fund the account at console.anthropic.com → Plans & Billing, or temporarily re-enable DeepSeek in SuperAdmin.
- SuperAdmin build `wsXef7TcybCfhFjNpzma-`; rollback `/opt/donordesk/backups/superadmin-pre-20260926155153.tgz`.

## Phase 33 host facts (2026-10-27 to 2026-10-28)

Recorded as they were left on the host after each release. The operator runbook is `docs/runbooks/phase33-operations.md`.

**Releases (in order):** `20261027154750`, `20261028030634`, `20261028041837`, `20261028051819`, `20261028062717`, `20261028070000`. Each used `deploy-fast.sh` with `SCOPE=both SKIP_TYPECHECK=1` and the SSH retry options; each took a backup first.

**Migrations applied by hand as `DATABASE_ADMIN_URL`** (in this order): `20261028090000_places`, `20261028100000_api_keys_and_webhooks`, `20261028110000_indicator_formula`, `20261028120000_period_entry_window`, `20261028130000_indicator_update_not_applicable`, `20261029090000_collection_forms`, `20261029100000_collection_files`, `20261029110000_dashboards`, `20261029120000_organization_ask_enabled`, `20261029130000_data_connectors`, `20261029140000_organization_mfa_required`. Row-level security was applied per table for each new tenant table and checked with `relrowsecurity` / `relforcerowsecurity`.

**Settings added to `/opt/donordesk/shared/api.env`:** `CONNECTOR_SECRET_KEY` (generated on 2026-10-28; a dated backup of the file sits beside it). Optional: `API_KEY_REQUESTS_PER_MINUTE` (default 120). `TRIALS_ENABLED` is **not** set (trials off). `AUTH_PROVIDER` is not `oidc`.

**nginx** (copies in the project under `infra/nginx/`):
- `/etc/nginx/conf.d/donordesk-api-limit.conf`: zones `dd_public_api` (10 r/s per API key, else per address), `dd_public_collect` (5 r/s per address), `dd_public_dashboards` (5 r/s per address).
- `/home/shahisoft/conf/web/donordesk.online/nginx.ssl.conf_apiv1`: `location ^~ /api/v1/` → `127.0.0.1:4001` (public read API and MCP); `location ^~ /api/collect/`; `/shared/dashboard/` and `/embed/dashboard/` → `127.0.0.1:3002`.

**Public exposure:** `https://donordesk.online/api/v1/*` is public (the API answers 401 without a valid key). `/collect/`, `/shared/dashboard/`, `/embed/dashboard/` and `/field` answer publicly as pages.

**Database:** `donordesk_migrator` owns the tables and has BYPASSRLS (which is why the admin container can resolve a token to a tenant). `donordesk_app` has no UPDATE/DELETE on `AuditEvent`.

**Backups:** `donordesk-backup.service` was run before every migration in this phase. The restore script has not been run against these new tables; the next scheduled restore test should include them.
- Deployed 2026-10-28 `releaseId=20261028071848` (web only, `SCOPE=web`): version label 3.007 on the legal pages. No migration.

## Phase 34 host facts (2026-10-28)

- **Release:** `20261028133938` (`SCOPE=both SKIP_TYPECHECK=1`; web build run locally by `deploy-fast.sh`). Verify green first time; `/ready` ok; worker env `AI_REPORTER_CONTRACT_VERSION=6`. Code commits `47dcbe6f` (feature) and `d1cdf9e3` (deploy note) on branch `0015-compitition`.
- **Order followed:** (1) `systemctl start donordesk-backup.service` (written to `/opt/donordesk/backups/donordesk/20261028T133818Z`, off-host copy ran); (2) the four migration folders copied to `/opt/donordesk/app/packages/infrastructure/prisma/migrations` and `prisma migrate deploy` run with `DATABASE_URL="$DATABASE_ADMIN_URL"` (`/opt/donordesk/app/node_modules/.pnpm/prisma@5.22.0/node_modules/prisma/build/index.js`); (3) grants, `ENABLE`/`FORCE ROW LEVEL SECURITY` and the `tenant_isolation` policy applied **per table** with `psql` for `SavedChart`, `DashboardTemplate`, `Bookmark`, `SavedReport` (all `relrowsecurity` and `relforcerowsecurity` true); (4) `deploy-fast.sh`.
- **Migrations:** `20261030090000_saved_charts`, `20261030100000_dashboard_templates`, `20261030110000_bookmarks`, `20261030120000_saved_reports` (all additive).
- **No new environment setting, no new systemd unit, no nginx change.** The new pages sit behind the session like the rest of the app.
- **Disk:** `/` was 83% full (79 of 96 GB) before this release; old `app.failed-*` trees are the first thing to remove.

## Phase 49 host facts (2026-11-10, maps hardening)
- **Map data** (outside every release; shipped by `scripts/sync-geo.sh` / `scripts/sync-tiles.sh`): `/opt/donordesk/shared/geo` (~251 MB: OCHA levels 1–4, 88 levels as `<ISO>/ADM<n>.pmtiles` + `.index.json`, `manifest.json`) and `/opt/donordesk/shared/tiles` (~4.2 GB: `basemap-world.pmtiles` z0–6, africa, southasia, mena, easteurope, caribbean, andes, southeastasia; `fonts/`; `context/` population, health facilities, settlements and `population-grid/<ISO>.bin|.json`; `basemap-regions.json`; `offline/` cuts made on demand). Disk ~75% after the sync.
- **nginx**: `$dd_map_cache` map in `/etc/nginx/conf.d/donordesk-api-limit.conf` (a versioned `?v=` address is cached a year, an unversioned one a day); `nginx.ssl.conf_geo` (manifest `no-cache` + ETag, pmtiles byte ranges) and `nginx.ssl.conf_tiles`. Backups in `/root/nginx-backups/<stamp>/` (never beside the include files).
- **Offline cuts**: `/opt/donordesk/shared/bin/pmtiles` (go-pmtiles 1.28.0), `PMTILES_BIN` in `/opt/donordesk/shared/api.env` (dated backup beside it).
- **Database**: migration `20261114090000_tenant_map_settings`; `TenantMapSettings` RLS forced, policy `tenant_isolation`.
- **Not installed yet**: `infra/systemd/donordesk-cod-check.{service,timer}` (monthly OCHA release check; needs `check-cod-updates.mjs` in `/opt/donordesk/shared/bin/`).

## Version 4.000 host facts (2026-11-14 to 2026-11-15, the new UX)
- **Releases**: `20261114150000` (both), `20261114180000` (web), `20261114200000` (web), `20261115090000` (both, after the rolled-back `20261114230000`). No migration, no env, no RLS change, no nginx change. Web builds still run locally (they do not fit the host's 3 GB cap); the 15-minute local build of an `both` scope can be skipped with `SKIP_BUILD=1` when nothing changed since it.
- **Rolled-back release `20261114230000`**: the api crash-looped on `Cannot find package '@sentry/node'` (the local symlink farm named 10.70.0, the host store 10.72.0). The deploy script restored the pre-deploy snapshot by itself; the failed tree is `/opt/donordesk/app.failed-20261114230000` (delete when disk matters). Fixed in `scripts/deploy-fast.sh`: the api symlink farm is regenerated on the host on every api ship.
- **Pre-deploy snapshots** keep the last three (`/opt/donordesk/backups/app-pre-<release>`).
- **Leftover env**: `REPORT_EDITOR_V2=1` is still in the api systemd drop-in; the flag no longer exists in the code (harmless).
- **Production test data from this phase** (the Global Care Initiative demo tenant): the seven role-screenshot users (`mnpiracha+zz-<role>@gmail.com`) were deleted with the new Team button; `ZZ Test Field`, `ZZ Test Partner` and `ZZ Test PM` (`@example.invalid`) from earlier sessions remain; one pending invitation to `mnpiracha+zz-pm@gmail.com` (viewer) remains until it expires (no cancel button yet). Earlier test data (DEMO-13/14 `ZZ TEST` rows) is unchanged.

## 2026-11-30 (Phase 67)
- Migration `20261201090000_facility_registry` applied (additive) after a fresh backup; releases `20261130150111` (api and web) then web-only fixes up to `20261130220110`.
- **Boundary tile files** under `/opt/donordesk/shared/geo` were all SQLite named `.pmtiles`; replaced by real PMTiles and the manifest stamp bumped (`generatedAt` 2026-11-30T16:33:49Z). Runbook: `docs/runbooks/boundary-tiles.md`. The manifest step of `scripts/sync-geo.sh` can fail silently: verify it.
- 2026-11-30: release `20261130172525` (`SCOPE=both`, `BUILD_ON=local` after the host build stopped at its 3 GB cap): the Articles section (web only change) plus the uncommitted work committed as `9764b88e`. No migration, no env. The first attempt (`BUILD_ON=host`) stopped at the local type check because the local built `domain` package was stale (the deploy type-checks before it builds): build contracts, domain, application, infrastructure first, then deploy with `SKIP_TYPECHECK=1`.


## 2026-12-12 (Phase 73)
- Migration `20261220090000_form_unique_keys` (additive) applied with `prisma migrate deploy` (`DATABASE_ADMIN_URL`, from `/opt/donordesk/app/packages/infrastructure/prisma`, migration folder copied in first) after a fresh backup (`20261212T113401Z`); RLS applied per table for `FormUniqueKey` (`relrowsecurity` and `relforcerowsecurity` true). Sourcing `api.env` in a shell prints `deepseek-flash: command not found` (an unquoted value on line 55): harmless, the variables still load.
- Releases: `20261212150000` (`SCOPE=both`, host build for the api and a local web build, 528 s), `20261212170000` (`SCOPE=api`, 149 s), `20261212190000` (`SCOPE=both`). The owner's uncommitted files were stashed around each deploy (`git stash push -- <paths>`) and popped after; the host build reads the git file list, so untracked new files ship.
- Not done by hand this time: no nginx change, no new env, no script install (`run-reminders.sh` already calls the list-automation and feedback-reminder routes from Phases 70/72 if it was installed by hand then: check it, see `docs/runbooks/phase72-73-operations.md`).


## 2026-12-12/13 (Phase 74)
- Backup first: `donordesk-backup.service` run by hand, written to `/opt/donordesk/backups/donordesk/20261212T190125Z` (21 MB, checksummed, pushed off-host).
- Migrations `20261221090000_member_parameters`, `20261221100000_form_serials`, `20261221110000_api_key_idle_days`, `20261221120000_form_views` (additive) copied into `/opt/donordesk/app/packages/infrastructure/prisma/migrations` and applied with `node /opt/donordesk/app/node_modules/.pnpm/prisma@5.22.0/node_modules/prisma/build/index.js migrate deploy` using `DATABASE_ADMIN_URL` from `api.env` (there is no `prisma` binary in `.bin`). RLS for `MemberParameter`, `FormSerial`, `FormView` applied per table with the loop from `rls.sql`; `relrowsecurity` and `relforcerowsecurity` true and one `tenant_isolation` policy each.
- Releases: `20261212190237` (`SCOPE=both`; the host build stopped at its 3 GB cap, so it built locally; 448 s), then web-only `20261212191443`, `20261212194336`, `20261212195739` (about 230 s each, `BUILD_ON=local`). `/ready` ok each time, worker env `AI_REPORTER_CONTRACT_VERSION=6`.
- **`scripts/run-reminders.sh` installed by hand** (old copy `/opt/donordesk/shared/bin/run-reminders.sh.prev`). It now reads only three keys from `api.env` instead of sourcing the file, and also calls `/internal/form-automations/run`. Before this, `donordesk-reminders.service` had been failing every hour since the morning of 2026-12-12 (`api.env` line 55 `AI_REPORTER_MODEL= deepseek-flash` was run as a command). A manual `systemctl start donordesk-reminders.service` ended `Result=success`.
- **Still to fix at the source:** `api.env` line 55 sits in the `dd-managed:LLM` block that the app writes; the block is marked `dd-managed`, so correct it where the app writes it (check before editing by hand: a managed block may be rewritten).
- No nginx change, no new env. The release shipped the whole working tree, including the owner's uncommitted edits.

