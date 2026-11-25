import "dotenv/config";
import { app } from "./app";
import { getPrisma } from "./lib/prisma";

const port = Number(process.env.PORT ?? 3000);

async function startServer(): Promise<void> {
  const prisma = getPrisma();

  try {
    await prisma.$queryRaw`SELECT 1`;
  } catch (error) {
    await prisma.$disconnect();
    throw error;
  }

  console.log("PostgreSQL connection verified.");
  app.listen(port, () => {
    console.log(`Pocket Ledger is listening on http://localhost:${port}`);
  });
}

void startServer().catch(() => {
  console.error("PostgreSQL connection check failed. Check DATABASE_URL and database availability.");
  process.exitCode = 1;
});
