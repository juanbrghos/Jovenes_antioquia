import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("Admin2026!", 12);
  await prisma.user.upsert({
    where: { username: "admin" },
    update: {},
    create: {
      name: "Administrador General",
      username: "admin",
      passwordHash,
      role: Role.ADMIN,
      isTreasurer: true,
      sede: null,
    },
  });
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
