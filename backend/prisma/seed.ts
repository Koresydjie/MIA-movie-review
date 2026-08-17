import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

const DEVELOPMENT_USERS = [
  {
    email: "demo@example.com",
    password: "password123",
    fullName: "Demo User",
  },
  {
    email: "reviewer@example.com",
    password: "password123",
    fullName: "Development Reviewer",
  },
] as const;

async function main() {
  if (process.env.NODE_ENV === "production") {
    throw new Error("Development seed data must not be run in production.");
  }

  for (const user of DEVELOPMENT_USERS) {
    const passwordHash = await bcrypt.hash(user.password, 12);

    await prisma.user.upsert({
      where: { email: user.email },
      update: {
        fullName: user.fullName,
        passwordHash,
      },
      create: {
        email: user.email,
        fullName: user.fullName,
        passwordHash,
      },
    });
  }
}

main()
  .then(async () => {
    console.log("Seeded development-only users:", DEVELOPMENT_USERS.map((user) => user.email).join(", "));
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
