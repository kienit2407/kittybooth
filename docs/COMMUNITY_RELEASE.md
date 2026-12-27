# Community release checklist

This release candidate starts from production e9769d8 and includes the approved Studio, Gallery, Stack, printing, camera and Community features. All DEV-only routes, fake admin session, fake catalog, demo database and demo media have been removed. Do not deploy the combined DEV branch.

Before publishing Community:
1. Review and apply only docs/migrations/20261227_community.sql to the intended database; verify all four new tables and indexes. Do not run unrelated schema pushes.
2. Create separate private R2 bucket, public access disabled, use a dedicated scoped token, not the frame or QR bucket. Configure R2_COMMUNITY_BUCKET_NAME, R2_COMMUNITY_ACCESS_KEY_ID, R2_COMMUNITY_SECRET_ACCESS_KEY and strong distinct COMMUNITY_RATE_SECRET in target environment (see .env.example). Do not commit secret values.
3. Make Preview first and test actual upload → pending/private → admin approval → public view/like/report/remove with disposable consented synthetic photos. Check that pending/direct image access from an unrelated session fails. Verify existing frame publication counts and Studio entry performance unchanged.
4. Only after the user approves Preview and production release, apply required production migration/configuration and publish the release candidate. The original local main has unpublished notification work; do not push that divergent branch for this release.

No production migration, storage creation/configuration or deploy has been performed at preparation time.
