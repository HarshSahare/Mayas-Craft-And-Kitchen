import { AuthProvider, ProductStatus } from "../generated/prisma/enums";
import { prisma } from "../infrastructure/database/prisma";
import bcrypt from "bcryptjs";

// --------------------------------------------------
// CONFIG
// --------------------------------------------------

const SEED_PASSWORD = "Password@123";
const PRODUCT_COUNT = 100;

const ADMIN_EMAIL = "admin@mayaskitchen.test";
const CUSTOMER_EMAIL = "customer@gmail.com";
const CUSTOMER_MOBILE = "+918888888888";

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

const seedCategories = [
  { name: "kitchen", parent: null },
  { name: "craft", parent: null },
  { name: "cakes", parent: "kitchen" },
  { name: "chocolates", parent: "kitchen" },
  { name: "traditional sweets", parent: "kitchen" },
  { name: "chocolate cakes", parent: "cakes" },
  { name: "fruit cakes", parent: "cakes" },
  { name: "home decor", parent: "craft" },
  { name: "gift items", parent: "craft" },
  { name: "empty test category", parent: "craft" },
] as const;

// --------------------------------------------------
// HELPERS
// --------------------------------------------------

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomElement<T>(array: readonly T[]): T {
  if (array.length === 0) {
    throw new Error("Cannot select from an empty array");
  }

  return array[randomInt(0, array.length - 1)]!;
}

function shuffle<T>(array: T[]): T[] {
  return [...array].sort(() => Math.random() - 0.5);
}

function randomDate(): Date {
  const start = new Date("2026-08-01T00:00:00Z").getTime();
  const end = new Date("2026-09-28T23:59:59Z").getTime();

  return new Date(randomInt(start, end));
}

function randomProductStatus(): ProductStatus {
  const value = Math.random();

  if (value < 0.8) return ProductStatus.ACTIVE;
  if (value < 0.9) return ProductStatus.DRAFT;

  return ProductStatus.HIDDEN;
}

// --------------------------------------------------
// ROLES
// --------------------------------------------------

async function seedRoles() {
  const customerRole = await prisma.role.upsert({
    where: { name: "CUSTOMER" },
    update: {},
    create: { name: "CUSTOMER" },
  });

  const adminRole = await prisma.role.upsert({
    where: { name: "ADMIN" },
    update: {},
    create: { name: "ADMIN" },
  });

  return { customerRole, adminRole };
}

// --------------------------------------------------
// USERS + AUTH IDENTITIES
// --------------------------------------------------

type SeedIdentity = {
  provider: AuthProvider;
  providerIdentityId: string;
};

async function ensureSeedUser({
  identities,
  name,
  roleId,
  passwordHash,
}: {
  identities: SeedIdentity[];
  name: string;
  roleId: number;
  passwordHash: string;
}) {
  // Find an existing account through any of its seed identities.
  const existingIdentity = await prisma.authIdentity.findFirst({
    where: {
      OR: identities.map((identity) => ({
        provider: identity.provider,
        providerIdentityId: identity.providerIdentityId,
      })),
    },
    include: {
      user: {
        include: {
          userIdentity: true,
        },
      },
    },
  });

  if (existingIdentity) {
    const user = existingIdentity.user;

    // Add any missing seed identities to the existing account.
    for (const identity of identities) {
      const alreadyLinked = user.userIdentity.some(
        (item) =>
          item.provider === identity.provider &&
          item.providerIdentityId === identity.providerIdentityId,
      );

      if (alreadyLinked) continue;

      // Never attach an identity already owned by another account.
      const identityOwner = await prisma.authIdentity.findUnique({
        where: {
          provider_providerIdentityId: {
            provider: identity.provider,
            providerIdentityId: identity.providerIdentityId,
          },
        },
      });

      if (identityOwner) {
        throw new Error(
          `Seed identity ${identity.provider}:${identity.providerIdentityId} ` +
            "is already owned by another user.",
        );
      }

      await prisma.authIdentity.create({
        data: {
          ...identity,
          userId: user.id,
          verifiedAt: new Date(),
        },
      });
    }

    return user;
  }

  // Create a new user and all their seed identities together.
  return prisma.user.create({
    data: {
      passwordHash,
      roleId,
      detail: {
        create: {
          name,
          address: "Nagpur, Maharashtra, India",
          latitude: 21.1458,
          longitude: 79.0882,
        },
      },
      userIdentity: {
        create: identities.map((identity) => ({
          ...identity,
          verifiedAt: new Date(),
        })),
      },
    },
  });
}

// --------------------------------------------------
// CATEGORIES
// --------------------------------------------------

async function ensureCategory(
  name: string,
  parentId: string | null,
  createdBy: string,
) {
  const existing = await prisma.category.findFirst({
    where: {
      name,
      parentId,
      deletedAt: null,
    },
  });

  if (existing) return existing;

  return prisma.category.create({
    data: {
      name,
      parentId,
      createdBy,
    },
  });
}

// --------------------------------------------------
// PRODUCTS
// --------------------------------------------------

async function ensureProducts(createdBy: string) {
  const products: { id: string; title: string }[] = [];

  for (let i = 0; i < PRODUCT_COUNT; i++) {
    const baseName = randomElement(productNames);
    const title = `${baseName} ${i + 1}`;

    const existing = await prisma.product.findFirst({
      where: {
        title,
        deletedAt: null,
      },
      select: {
        id: true,
        title: true,
      },
    });

    if (existing) {
      products.push(existing);
      continue;
    }

    const product = await prisma.product.create({
      data: {
        title,
        description: `Test product ${i + 1} for API testing.`,
        price: randomInt(399, 1999) * 100,
        status: randomProductStatus(),
        createdBy,
      },
      select: {
        id: true,
        title: true,
      },
    });

    products.push(product);
  }

  return products;
}

// --------------------------------------------------
// CATEGORY-PRODUCT ASSIGNMENTS
// --------------------------------------------------

async function seedCategoryProducts(
  categories: { id: string; name: string }[],
  products: { id: string; title: string }[],
  createdBy: string,
) {
  for (const category of categories) {
    // Keep the empty test category empty.
    if (category.name === "empty test category") continue;

    const existingAssignments = await prisma.categoryItem.findMany({
      where: {
        categoryId: category.id,
        deletedAt: null,
      },
      select: {
        productId: true,
      },
    });

    const existingProductIds = new Set(
      existingAssignments.map((item) => item.productId),
    );

    const availableProducts = products.filter(
      (product) => !existingProductIds.has(product.id),
    );

    const count = Math.min(randomInt(1, 20), availableProducts.length);

    const selectedProducts = shuffle(availableProducts).slice(0, count);

    if (selectedProducts.length === 0) continue;

    await prisma.categoryItem.createMany({
      data: selectedProducts.map((product) => ({
        categoryId: category.id,
        productId: product.id,
        createdBy,
        createdAt: randomDate(),
      })),
    });
  }
}

// --------------------------------------------------
// MAIN
// --------------------------------------------------

async function main() {
  console.log("🌱 Starting Maya's Kitchen seed...");

  const passwordHash = await bcrypt.hash(SEED_PASSWORD, 12);

  const { customerRole, adminRole } = await seedRoles();

  const admin = await ensureSeedUser({
    name: "Maya Admin",
    roleId: adminRole.id,
    passwordHash,
    identities: [
      {
        provider: AuthProvider.EMAIL,
        providerIdentityId: ADMIN_EMAIL,
      },
    ],
  });

  await ensureSeedUser({
    name: "Test Customer",
    roleId: customerRole.id,
    passwordHash,
    identities: [
      {
        provider: AuthProvider.EMAIL,
        providerIdentityId: CUSTOMER_EMAIL,
      },
      {
        provider: AuthProvider.MOBILE,
        providerIdentityId: CUSTOMER_MOBILE,
      },
    ],
  });

  const categoryMap = new Map<string, { id: string; name: string }>();

  for (const item of seedCategories) {
    const parentId = item.parent ? categoryMap.get(item.parent)?.id : null;

    if (item.parent && !parentId) {
      throw new Error(`Parent category not found: ${item.parent}`);
    }

    const category = await ensureCategory(
      item.name,
      parentId ?? null,
      admin.id,
    );

    categoryMap.set(item.name, {
      id: category.id,
      name: category.name,
    });
  }

  const categories = [...categoryMap.values()];

  const products = await ensureProducts(admin.id);

  await seedCategoryProducts(categories, products, admin.id);

  console.log("\n========== TEST DATA ==========\n");
  console.log(`Admin user ID: ${admin.id}`);
  console.log(`Products available: ${products.length}`);

  for (const category of categories) {
    const count = await prisma.categoryItem.count({
      where: {
        categoryId: category.id,
        deletedAt: null,
      },
    });

    console.log(`${category.name}: ${count} products`);
  }

  console.log("\n================================\n");
}

main()
  .catch((error) => {
    console.error("❌ Seeding failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
