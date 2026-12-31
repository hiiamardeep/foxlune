import "dotenv/config";
import { defineConfig } from "prisma/config";

// Migrations require a direct connection. The Next.js server uses Neon's pooler.
const direct = process.env.DIRECT_URL || process.env.DATABASE_URL?.replace(
  /-pooler(?=\.[\w.-]+\.neon\.tech[/:])/,
  ""
);

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  datasource: { url: direct },
});
