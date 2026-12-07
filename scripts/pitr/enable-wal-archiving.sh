#!/usr/bin/env bash
# Point-in-time recovery for the production Postgres (Phase 70.8): turns on continuous WAL archiving, so the database can be restored to any minute
# between two base backups instead of only to the last nightly backup.
#
# This script DOES NOT run by itself and, without APPLY=1, only prints what it would do. Applying needs a Postgres restart (a short outage), so do it in a quiet
# hour, after a fresh `donordesk-backup.service` run, and read memorybank/docs/runbooks/pitr.md first.
#   On the host, as root:   PGVERSION=16 ARCHIVE_DIR=/var/lib/postgresql/wal-archive APPLY=1 scripts/pitr/enable-wal-archiving.sh
set -euo pipefail
PGVERSION="${PGVERSION:-16}"
CLUSTER="${CLUSTER:-main}"
ARCHIVE_DIR="${ARCHIVE_DIR:-/var/lib/postgresql/wal-archive}"
CONF_DIR="/etc/postgresql/${PGVERSION}/${CLUSTER}/conf.d"
CONF="${CONF_DIR}/donordesk-wal.conf"
RETENTION_DAYS="${RETENTION_DAYS:-14}"

snippet() {
  cat <<CONF
# DonorDesk point-in-time recovery (Phase 70.8). Written by scripts/pitr/enable-wal-archiving.sh.
wal_level = replica
archive_mode = on
# Copy a finished WAL segment once, never overwrite, and report failure if the copy fails (Postgres then retries and keeps the segment).
archive_command = 'test ! -f ${ARCHIVE_DIR}/%f && cp %p ${ARCHIVE_DIR}/%f'
archive_timeout = 300
CONF
}

echo "Cluster ${PGVERSION}/${CLUSTER}; archive directory ${ARCHIVE_DIR}; settings file ${CONF}"
echo "----- settings that would be written -----"; snippet; echo "-------------------------------------------"
echo "Old segments would be removed after ${RETENTION_DAYS} days by a daily find (see the runbook), never while a base backup that needs them is the newest."
if [ "${APPLY:-0}" != "1" ]; then echo "Dry run. Nothing was changed. Set APPLY=1 to write the file and create the archive directory (a restart is still yours to schedule)."; exit 0; fi

[ "$(id -u)" = 0 ] || { echo "Run as root to apply." >&2; exit 1; }
install -d -o postgres -g postgres -m 0700 "${ARCHIVE_DIR}"
[ -d "${CONF_DIR}" ] || { echo "No ${CONF_DIR}: is this the right PGVERSION/CLUSTER?" >&2; exit 1; }
[ -e "${CONF}" ] && cp -a "${CONF}" "/root/${CONF##*/}.bak-$(date +%Y%m%d%H%M%S)"   # backups go outside the include folder
snippet > "${CONF}"
echo "Written. Settings take effect after:  systemctl restart postgresql@${PGVERSION}-${CLUSTER}   (a short outage: schedule it)."
echo "Then check:  sudo -u postgres psql -c \"select archived_count, last_archived_wal, failed_count from pg_stat_archiver\""
