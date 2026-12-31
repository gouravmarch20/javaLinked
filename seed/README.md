# Local test accounts

Run from the project root with Node 22 and the local stack running on port 8081.
Use one seed process at a time. No database credentials or npm install required.

- `node seed/index.mjs` creates or resumes the complete dataset.
- `node seed/index.mjs users` creates accounts and fills empty headlines.
- `node seed/index.mjs connections` or `node seed/index.mjs posts` requires the accounts first.
- `node seed/index.mjs status` signs in and reads the counts without creating data.

Sign in at http://localhost:5173/login with seed01@example.test through seed30@example.test.
Read the shared password with `cat .secrets/seed-password; echo`. Keep that ignored file
while these accounts exist. Never use these credentials outside local testing.

The script matches posts by author and text, comments by author and text on a post,
and likes by the signed-in user's feed. Rerunning can restore removed interactions.
Counts include additional activity on the seeded posts. Network totals cover only
the planned pairs. If a write fails, check service health and rerun to resume.
