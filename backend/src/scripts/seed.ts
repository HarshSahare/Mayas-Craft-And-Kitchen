import { ProductStatus } from "../generated/prisma/enums";
import { prisma } from "../infrastructure/database/prisma";
import bcrypt from "bcryptjs";

const productNames = [
  "belgian chocolate cake",
  "chocolate truffle cake",
  "white chocolate cranberry cake",
  "white oreo crunch cake",
  "strawberry cake",
  "red velvet cake",
  "butterscotch cake",
  "black forest cake",
  "pineapple cake",
  "mango cake",
  "belgian chocolate box",
  "dark chocolate box",
  "milk chocolate box",
  "hazelnut chocolate box",
  "rose modak",
  "kaju katli",
  "motichoor ladoo",
  "besan ladoo",
  "pista barfi",
  "coconut barfi",
  "chocolate gift hamper",
  "premium gift box",
  "handmade gift box",
  "decorative gift box",
  "floral gift box",
  "wooden decor set",
  "handmade candle",
  "resin art piece",
  "wall hanging",
  "decorative tray",
];

function randomInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomElement<T>(array: T[]): T {
  if (array.length === 0) {
    throw new Error("Cannot select from an empty array");
  }
  return array[randomInt(0, array.length - 1)]!;
}

function shuffle<T>(array: T[]) {
  return [...array].sort(() => Math.random() - 0.5);
}

function randomDate() {
  const start = new Date("2026-08-01T00:00:00Z").getTime();
  const end = new Date("2026-09-28T23:59:59Z").getTime();
  return new Date(randomInt(start, end));
}

async function main() {
  console.log("🌱 Starting seeding user...");
  const passwordHash = await bcrypt.hash("Password@123", 12);

  const admin = await prisma.user.upsert({
    where: { phoneNumber: "9999999999" },
    update: {},
    create: {
      phoneNumber: "9999999999",
      passwordHash,
      email: "admin@gmail.com",
      detail: {
        create: {
          name: "maya admin",
          address: "nagpur, maharashtra, india",
          latitude: 21.1458,
          longitude: 79.0882,
        },
      },
    },
  });

  await prisma.user.upsert({
    where: { phoneNumber: "8888888888" },
    update: {},
    create: {
      phoneNumber: "8888888888",
      passwordHash,
      email: "customer@gmail.com",
      detail: {
        create: {
          name: "test customer",
          address: "nagpur, maharashtra, india",
          latitude: 21.1458,
          longitude: 79.0882,
        },
      },
    },
  });

  const createdBy = admin.id;

  // --------------------------------------------------
  // CATEGORIES
  // --------------------------------------------------
  const kitchen = await prisma.category.create({
    data: { name: "kitchen", createdBy },
  });
  const craft = await prisma.category.create({
    data: { name: "craft", createdBy },
  });
  const cakes = await prisma.category.create({
    data: { name: "cakes", parentId: kitchen.id, createdBy },
  });
  const chocolates = await prisma.category.create({
    data: { name: "chocolates", parentId: kitchen.id, createdBy },
  });
  const traditionalSweets = await prisma.category.create({
    data: { name: "traditional sweets", parentId: kitchen.id, createdBy },
  });
  const chocolateCakes = await prisma.category.create({
    data: { name: "chocolate cakes", parentId: cakes.id, createdBy },
  });
  const fruitCakes = await prisma.category.create({
    data: { name: "fruit cakes", parentId: cakes.id, createdBy },
  });
  const homeDecor = await prisma.category.create({
    data: { name: "home decor", parentId: craft.id, createdBy },
  });
  const giftItems = await prisma.category.create({
    data: { name: "gift items", parentId: craft.id, createdBy },
  });
  await prisma.category.create({
    data: { name: "empty test category", parentId: craft.id, createdBy },
  });

  const categories = [
    kitchen,
    craft,
    cakes,
    chocolates,
    traditionalSweets,
    chocolateCakes,
    fruitCakes,
    homeDecor,
    giftItems,
  ];

  // --------------------------------------------------
  // PRODUCTS
  // --------------------------------------------------
  const products = [];
  for (let i = 0; i < 100; i++) {
    const baseName = randomElement(productNames);
    const statusRandom = Math.random();
    const product = await prisma.product.create({
      data: {
        title: `${baseName} ${i + 1}`,
        description: `test product ${i + 1} for api testing.`,
        price: randomInt(399, 1999) * 100,
        status:
          statusRandom < 0.8
            ? ProductStatus.ACTIVE
            : statusRandom < 0.9
              ? ProductStatus.DRAFT
              : ProductStatus.HIDDEN,
        createdBy,
      },
    });
    products.push(product);
  }

  // --------------------------------------------------
  // RANDOM CATEGORY ASSIGNMENT
  // --------------------------------------------------
  for (const category of categories) {
    const numberOfProducts = randomInt(1, 20);
    const selectedProducts = shuffle(products).slice(0, numberOfProducts);
    await prisma.categoryItem.createMany({
      data: selectedProducts.map((product) => ({
        categoryId: category.id,
        productId: product.id,
        createdBy,
        createdAt: randomDate(),
      })),
      skipDuplicates: true,
    });
  }

  // --------------------------------------------------
  // OUTPUT
  // --------------------------------------------------
  console.log("\n========== TEST DATA ==========\n");
  console.log(`Created ${products.length} products.`);
  for (const category of categories) {
    const count = await prisma.categoryItem.count({
      where: { categoryId: category.id },
    });
    console.log(`${category.name}: ${count} products`);
  }
  console.log("empty test category: 0 products");
  console.log("\n================================\n");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
