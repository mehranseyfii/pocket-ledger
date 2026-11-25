# Pocket Ledger

Express and TypeScript starter.

## Development

```sh
npm ci
npm run dev
```

The development server reloads when source files change. It listens on
port 3000 by default. Set the `PORT` environment variable to override it.
`GET /health` returns `{"status":"ok"}`.

- `src/server.ts` starts the HTTP server.
- `src/app.ts` configures the Express app.
- `src/routes/` contains route handlers.

Run `npm run typecheck` to check types. For production, run `npm run build`
and then `npm start`.

## PostgreSQL and Prisma

Set `DATABASE_URL` in your local `.env` using the format below.

```dotenv
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DATABASE?schema=public"
```

Define models in `prisma/schema.prisma` and call `getPrisma()` from
`src/lib/prisma.ts` where the application needs database access.
At startup, the server runs `SELECT 1` and only starts listening after
the database responds. This check does not require any tables.

After adding or changing a model, run `npx prisma migrate dev --name <name>`
against your development database. Development and build scripts generate
Prisma Client automatically. To generate it on demand, run `npm run db:generate`.
