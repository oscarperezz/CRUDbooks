import { PrismaClient, BookStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const hashedPassword = await bcrypt.hash("password123", 10);

  const user = await prisma.user.upsert({
    where: { email: "demo@mybooks.com" },
    update: {},
    create: {
      name: "Demo User",
      email: "demo@mybooks.com",
      password: hashedPassword,
    },
  });

  const existingCount = await prisma.book.count({ where: { userId: user.id } });

  if (existingCount === 0) {
    await prisma.book.createMany({
      data: [
        {
          title: "Harry Potter and the Philosopher's Stone",
          author: "J.K. Rowling",
          description: "A young wizard discovers his magical heritage on his eleventh birthday.",
          genre: "Fantasy",
          status: BookStatus.COMPLETED,
          rating: 5,
          coverUrl: "https://covers.openlibrary.org/b/isbn/9780747532699-L.jpg",
          userId: user.id,
        },
        {
          title: "Harry Potter and the Chamber of Secrets",
          author: "J.K. Rowling",
          description: "Harry's second year at Hogwarts brings a mysterious threat from the Chamber of Secrets.",
          genre: "Fantasy",
          status: BookStatus.COMPLETED,
          rating: 4,
          coverUrl: "https://covers.openlibrary.org/b/isbn/9780747538493-L.jpg",
          userId: user.id,
        },
        {
          title: "Dune",
          author: "Frank Herbert",
          description: "A science fiction epic set on the desert planet Arrakis.",
          genre: "Sci-Fi",
          status: BookStatus.READING,
          rating: 5,
          coverUrl: "https://covers.openlibrary.org/b/isbn/9780441172719-L.jpg",
          userId: user.id,
        },
        {
          title: "Atomic Habits",
          author: "James Clear",
          description: "An easy and proven way to build good habits and break bad ones.",
          genre: "Non-Fiction",
          status: BookStatus.TO_READ,
          rating: null,
          coverUrl: "https://covers.openlibrary.org/b/isbn/9780735211292-L.jpg",
          userId: user.id,
        },
      ],
    });
  }

  console.log("Seed completed! Demo login: demo@mybooks.com / password123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
