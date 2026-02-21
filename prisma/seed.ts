import { PrismaClient } from "generated-prisma-client";
import bcrypt from "bcrypt";

const db = new PrismaClient();

async function main() {
  const username = process.env.SEED_USERNAME || "admin";
  const password = process.env.SEED_PASSWORD || "changeme";
  const email = process.env.SEED_EMAIL || "admin@example.com";

  const hashedPassword = await bcrypt.hash(password, 10);

  await db.user.upsert({
    where: { username },
    update: {},
    create: {
      username,
      password: hashedPassword,
      email,
    },
  });

  console.log(`User "${username}" seeded.`);
}

main()
  .catch(console.error)
  .finally(() => db.$disconnect());
