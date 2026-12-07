# Point-in-time recovery (Phase 70.8)

**DonorDesk Version 4.01** · status: **prepared, not enabled on production.** The public security page says there is no point-in-time recovery; keep saying so until the steps below are done and a restore has been rehearsed.

## What it gives
Today the database is restored to the last nightly backup (`donordesk-backup.service`, encrypted, restore-tested by `scripts/restore-backup.sh`). With WAL archiving it can be restored to any minute between two base backups, so a bad change at 14:10 costs 14:10 onwards, not the whole day.

## Turning it on (needs a short outage)
1. Run the nightly backup by hand and confirm it finished (`systemctl start donordesk-backup.service`).
2. Look first: `PGVERSION=16 scripts/pitr/enable-wal-archiving.sh` (dry run: prints the settings, changes nothing).
3. In a quiet hour: `APPLY=1 scripts/pitr/enable-wal-archiving.sh`, then `systemctl restart postgresql@16-main`.
4. Check it archives: `select archived_count, last_archived_wal, failed_count from pg_stat_archiver;` (failed_count must stay 0; a growing count means the disk is full or the directory is wrong, and WAL then piles up in `pg_wal`: watch the disk, the host `/` was about 81-89 % full).
5. Copy the archive off the host (the same off-host push the backups use: rclone to the Drive remote). An archive that lives only on the database host is not a recovery plan.
6. Retention: keep WAL back to the oldest base backup you still keep (14 days by default), never less. Remove older segments with `find <archive> -type f -mtime +14 -delete` from a daily timer, after confirming a newer base backup exists.

## Restoring to a moment (rehearse this before you need it)
1. Stop the app (`systemctl stop donordesk-api donordesk-web donordesk-workers`).
2. Restore the newest base backup from before the moment into an empty data directory (or a scratch cluster first: `scripts/restore-backup.sh` does this for the nightly dump).
3. Set `restore_command = 'cp <archive>/%f %p'` and `recovery_target_time = '2026-12-10 14:09:00+00'`, `recovery_target_action = 'promote'`, create `recovery.signal`, start Postgres, and wait for it to promote.
4. Check the data at that moment, then start the app. Record what was lost.

## Not yet done (owner decisions)
- Base backups are logical dumps today. Point-in-time recovery needs a physical base backup (`pg_basebackup`) to replay WAL onto; add it to `scripts/backup.sh` as a weekly step before enabling.
- A rehearsed restore, with the time it took, written in `memorybank/docs/runbooks/disaster-recovery.md`.
- Updating `/security` only after both of the above (the page may claim only what the system does).
