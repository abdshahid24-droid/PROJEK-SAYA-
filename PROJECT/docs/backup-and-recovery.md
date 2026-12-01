# Backup and recovery — Kelab Gimnasium UMSKAL

This guide covers the existing Supabase project without changing its production data. Do not restore into production as a routine test.

## What is known, and what still needs checking

The application uses Supabase for published content, leadership, programmes, gallery records, settings, complaints, and private complaint evidence. The connected application interface does not expose the Supabase subscription tier or backup configuration, so the current plan and whether scheduled backups or Point-in-Time Recovery (PITR) are enabled have **not** been verified. The project owner should check the project’s plan and backup settings before relying on a retention period or recovery point.

According to the current [Supabase backup documentation](https://supabase.com/docs/guides/platform/backups), paid Pro, Team, and Enterprise projects have daily database backups with plan-dependent retention; PITR is a separately priced add-on for eligible paid plans. Supabase documents a recovery point of up to approximately two minutes for PITR. Enabling PITR replaces the standard daily backup schedule. Confirm current pricing, availability, and retention in the project’s billing and backup settings; they can change.

**Database backups do not include the contents of Supabase Storage.** They preserve Storage metadata, not the image files. The `complaints-evidence` bucket is private and may contain personal information; it requires a separate protected backup process.

## Recommended protection

1. In the Supabase project, check **Database → Backups** and the project billing plan. Confirm and record whether daily backups are available and the exact retention shown there. Pro currently includes 7 days, Team 14 days, and Enterprise up to 30 days. If a shorter recovery point is required and the project is eligible, review **Database → Point in Time** and current PITR pricing with the project owner. PITR currently offers up to a two-minute RPO and replaces daily backups. No backup or PITR setting has been enabled by this code change.
2. Keep native scheduled database backups enabled where available. Treat them as the fast recovery layer, not as the only copy.
3. Every Monday at 09:00 Malaysia Time, or the next working day after a holiday, create an encrypted database dump from an authorised, secured workstation using the supported [Supabase CLI `db dump` command](https://supabase.com/docs/reference/cli/supabase-db-dump). Include the application-owned `public` schema (including content, leadership, programmes, gallery, settings, complaint records, and RLS policies). Avoid putting database passwords or service-role keys in chat, source control, command history, or the dump filename.
4. Back up required Storage object files separately. Include the club’s media assets and, only when there is a documented operational need, private complaint evidence. Keep evidence backups encrypted, access-restricted, and separate from public website assets. Do not copy private evidence to a public bucket or include signed URLs in the archive.
5. Store the encrypted backup in a private location with access limited to designated administrators. Keep at least one protected copy outside the production Supabase project. Maintain an inventory with date, project/environment, schema version, and backup size; never include credentials in the inventory.
6. Preserve the migration and application source in the authorised private repository. Do not treat source control as a data backup.

## Weekly manual database dump

Run this only from an administrator workstation with the Supabase CLI installed and authenticated to the organisation’s Supabase account. Set `SUPABASE_PROJECT_REF` to the production project reference in the protected shell environment; do not paste access tokens or database passwords into a command, chat, ticket, or source file. Confirm the selected project before running the export.

```sh
supabase db dump --remote="$SUPABASE_PROJECT_REF" --schema public -f gym-umskal-public.sql
```

Encrypt the resulting file immediately with the organisation’s approved encryption tool before moving it off the workstation. Upload only the encrypted archive to access-controlled storage, then securely remove the unencrypted working copy according to the workstation’s data-handling policy. Do not use a public file-sharing link.

For Storage objects, use the supported Supabase Storage API from a trusted, access-controlled workstation: enumerate each required bucket with `storage.from(bucket).list(...)`, download each object with `storage.from(bucket).download(path)`, and preserve its bucket, path, and content type in the encrypted archive. Paginate every folder rather than assuming one `list` call returns all objects. Authenticate as a designated administrator where policies permit; use a service-role credential only in this trusted server-side backup process, read from the organisation’s secret manager and never embed it in a browser, script committed to Git, or command text. During restore, upload objects back to their original paths in the matching bucket and confirm the bucket privacy settings separately. The `complaints-evidence` bucket contains sensitive material: limit this export to designated administrators, encrypt it before transfer, and record that it includes private evidence without listing names or email addresses in the inventory.

## Integrity checks

For each weekly backup, record the encrypted file size and a SHA-256 checksum, then verify the checksum after upload and again before restore. Confirm that the dump is non-empty and that the export command completed successfully. A matching checksum confirms file integrity, not that the database can be restored; a staging restore is required to verify recoverability.

## Safe restore drill

1. Create or select an isolated staging Supabase project. Never point a restore command at the production connection string.
2. Decrypt a copy of the archive into a protected temporary directory and verify its recorded checksum before use.
3. Restore the application schema and data into staging with the PostgreSQL client, stopping on the first SQL error. Use a staging-only connection string obtained from the secret manager:

   ```sh
   psql "$STAGING_DB_URL" -v ON_ERROR_STOP=1 -f gym-umskal-public.sql
   ```

   Confirm `STAGING_DB_URL` targets the isolated test project before running the command. Review the Supabase CLI documentation for current dump format and restore compatibility first.
4. Recreate test administrator identities through the supported Supabase Auth workflow; do not export or circulate passwords or service-role keys. Reconcile the staging `admin_users` entries only with test identities.
5. Restore required Storage objects into private staging buckets, preserve privacy settings, and verify that public visitors cannot list, fetch, or modify private complaint records or evidence. Test a short-lived signed URL with an authorised staging administrator.
6. Confirm that published content, complaint statuses, RLS policies, indexes, and representative images are present. Do not email real complaint records or evidence as part of the verification report.
7. Delete the temporary plaintext dump and staging data according to the organisation’s retention policy after the drill.

A PITR or native backup recovery should first be tested in a separate project/environment whenever the Supabase recovery workflow allows it. Do not perform destructive recovery or reset operations on production as a test.

## Suggested handover record

Maintain a restricted handover record with the project owner, plan and backup settings last checked, weekly backup location, designated custodians, last successful integrity check, and last successful staging restore date. Keep credentials in the organisation’s secret manager, not in this document. Revisit the plan and recovery process at least once per leadership handover.
