import { ProductStatus } from "../generated/prisma/enums";
import { prisma } from "../infrastructure/database/prisma";
import bcrypt from "bcryptjs";

const productNames = [
  "Belgian Chocolate Cake",
  "Chocolate Truffle Cake",
  "White Chocolate Cranberry Cake",
  "White Oreo Crunch Cake",
  "Strawberry Cake",
  "Red Velvet Cake",
  "Butterscotch Cake",
  "Black Forest Cake",
  "Pineapple Cake",
  "Mango Cake",
  "Belgian Chocolate Box",
  "Dark Chocolate Box",
  "Milk Chocolate Box",
  "Hazelnut Chocolate Box",
  "Rose Modak",
  "Kaju Katli",
  "Motichoor Ladoo",
  "Besan Ladoo",
  "Pista Barfi",
  "Coconut Barfi",
  "Chocolate Gift Hamper",
  "Premium Gift Box",
  "Handmade Gift Box",
  "Decorative Gift Box",
  "Floral Gift Box",
  "Wooden Decor Set",
  "Handmade Candle",
  "Resin Art Piece",
  "Wall Hanging",
  "Decorative Tray",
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
    where: {
      phoneNumber: "9999999999",
    },
    update: {},
    create: {
      phoneNumber: "9999999999",
      passwordHash,
      email: "admin@gmail.com",

      detail: {
        create: {
          name: "Maya Admin",
          address: "Nagpur, Maharashtra, India",
          latitude: 21.1458,
          longitude: 79.0882,
        },
      },
    },
  });

  await prisma.user.upsert({
    where: {
      phoneNumber: "8888888888",
    },
    update: {},
    create: {
      phoneNumber: "8888888888",
      passwordHash,
      email: "customer@gmail.com",

      detail: {
        create: {
          name: "Test Customer",
          address: "Nagpur, Maharashtra, India",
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
    data: {
      name: "Kitchen",
      createdBy,
    },
  });

  const craft = await prisma.category.create({
    data: {
      name: "Craft",
      createdBy,
    },
  });

  const cakes = await prisma.category.create({
    data: {
      name: "Cakes",
      parentId: kitchen.id,
      createdBy,
    },
  });

  const chocolates = await prisma.category.create({
    data: {
      name: "Chocolates",
      parentId: kitchen.id,
      createdBy,
    },
  });

  const traditionalSweets = await prisma.category.create({
    data: {
      name: "Traditional Sweets",
      parentId: kitchen.id,
      createdBy,
    },
  });

  const chocolateCakes = await prisma.category.create({
    data: {
      name: "Chocolate Cakes",
      parentId: cakes.id,
      createdBy,
    },
  });

  const fruitCakes = await prisma.category.create({
    data: {
      name: "Fruit Cakes",
      parentId: cakes.id,
      createdBy,
    },
  });

  const homeDecor = await prisma.category.create({
    data: {
      name: "Home Decor",
      parentId: craft.id,
      createdBy,
    },
  });

  const giftItems = await prisma.category.create({
    data: {
      name: "Gift Items",
      parentId: craft.id,
      createdBy,
    },
  });

  await prisma.category.create({
    data: {
      name: "Empty Test Category",
      parentId: craft.id,
      createdBy,
    },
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

    const product = await prisma.product.create({
      data: {
        title: `${baseName} ${i + 1}`,
        description: `Test product ${i + 1} for API testing.`,
        price: randomInt(399, 1999) * 100,
        status: ProductStatus.ACTIVE,
        createdBy,
      },
    });

    products.push(product);
  }

  // --------------------------------------------------
  // RANDOM CATEGORY ASSIGNMENT
  // --------------------------------------------------

  for (const category of categories) {
    // Random number between 1 and 20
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
      where: {
        categoryId: category.id,
      },
    });

    console.log(`${category.name}: ${count} products`);
  }

  console.log(`Empty Test Category: 0 products`);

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
