# Community release checklist

This release candidate starts from production e9769d8 and includes the approved Studio, Gallery, Stack, printing, camera and Community features. All DEV-only routes, fake admin session, fake catalog, demo database and demo media have been removed. Do not deploy the combined DEV branch.

Before publishing Community:
1. Review and apply only docs/migrations/20261227_community.sql to the intended database; verify all four new tables and indexes. Do not run unrelated schema pushes.
2. Create separate private R2 bucket, public access disabled, use a dedicated scoped token, not the frame or QR bucket. Configure R2_COMMUNITY_BUCKET_NAME, R2_COMMUNITY_ACCESS_KEY_ID, R2_COMMUNITY_SECRET_ACCESS_KEY and strong distinct COMMUNITY_RATE_SECRET in target environment (see .env.example). Do not commit secret values.
3. Validate upload → pending/private → admin approval → public view/like/report/remove with disposable consented synthetic photos. Check that pending/direct image access from an unrelated session fails. Verify existing frame publication counts and Studio entry unchanged.
4. The owner chose direct production configuration instead of a Preview deployment. Publish only after release approval. The original local main has unpublished notification work; do not push that divergent branch for this release.

## Configuration status (2026-12-27)
- Production Neon migration applied: four Community tables and indexes verified; all 273 existing frame records unchanged.
- Dedicated private production R2 bucket created with public access disabled; owner configured scoped credentials.
- All four new environment variable names verified in Vercel Production and local environment; no values recorded.
- Local API read smoke: public feed HTTP 200, unauthenticated admin HTTP 401, unknown image HTTP 404. Owner tested real upload, approval and removal through local Studio against production DB/R2: post status removed, both image and thumbnail HEAD 404. Website deployment still pending at preparation time.
- An earlier unused Preview branch is set to expire automatically; no Preview deployment was made. Do not use the unused Preview bucket for production.
