# Tejaswi — personal blog

Next.js 16 + Prisma 7 on Supabase (Postgres, Auth, Storage).

## Run locally

1. Copy `.env.example` to `.env` and fill in the Supabase values and `ADMIN_EMAIL`.
2. Install and generate the Prisma client (npm 12 blocks the `postinstall` script that would normally do it):

   ```bash
   npm install
   npx prisma generate
   ```

3. Apply migrations (only needed on a fresh database) and optionally seed sample posts:

   ```bash
   npx prisma migrate deploy
   npm run db:seed
   ```

4. `npm run dev` and open http://localhost:3000. The admin studio is at `/admin`; sign in with the `ADMIN_EMAIL` account from Supabase Auth.

If the dev server throws odd font or module errors after a long break, delete `.next/` and restart.

## Checks

```bash
npm test && npm run lint && npm run build
```
