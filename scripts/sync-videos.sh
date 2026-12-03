#!/usr/bin/env bash
# Ships the tutorial videos (Temp/videos, ~260 MB) to the shared folder nginx serves at /videos/. They are not part of a release.
# One-time host setup: infra/nginx/donordesk.online.nginx.ssl.conf_videos. The list the support page shows is
# apps/web/src/features/support-videos/domain/videos.ts (a video there needs its file here).
#   scripts/sync-videos.sh            # sync
#   DRY_RUN=1 scripts/sync-videos.sh  # list what would change
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SRC="${SRC:-${ROOT}/Temp/videos/}"
DEST="/opt/donordesk/shared/videos/"
SSH_OPTS="${SSH_OPTS:--o ConnectTimeout=20 -o ServerAliveInterval=15}"
ls "${SRC}"*.mp4 >/dev/null 2>&1 || { echo "No videos in ${SRC}" >&2; exit 1; }
FLAGS=(-a --no-owner --no-group --include='*.mp4' --exclude='*')
[[ "${DRY_RUN:-0}" == "1" ]] && FLAGS+=(--dry-run --itemize-changes)
ssh ${SSH_OPTS} contabo "mkdir -p ${DEST}"
rsync "${FLAGS[@]}" -e "ssh ${SSH_OPTS}" "${SRC}" "contabo:${DEST}"
[[ "${DRY_RUN:-0}" == "1" ]] || ssh ${SSH_OPTS} contabo "chown -R donordesk:donordesk ${DEST} && echo synced: \$(du -sh ${DEST} | cut -f1)"
