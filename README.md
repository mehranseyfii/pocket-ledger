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
