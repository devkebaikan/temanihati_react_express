import { createApp } from "./app";
import { env } from "./config/env";
import { prisma } from "./config/prisma";

async function startServer() {
  await prisma.$connect();
  const app = createApp();

  const server = app.listen(env.PORT, () => {
    console.log(`TemaniHati Backend berjalan di http://localhost:${env.PORT}`);
  });

  const shutdown = async () => {
    server.close(async () => {
      await prisma.$disconnect();
      process.exit(0);
    });
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

startServer().catch(async (err) => {
  console.error("Gagal menjalankan server:", err);
  await prisma.$disconnect();
  process.exit(1);
});
