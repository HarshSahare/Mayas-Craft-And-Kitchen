import bcrypt from "bcryptjs";
import {prisma} from "../infrastructure/database/prisma";
import { ProductStatus } from "../generated/prisma/enums";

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

  const customer = await prisma.user.upsert({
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

  // --------------------------------------------------
  // CATEGORIES
  // --------------------------------------------------

  const cakes = await prisma.category.create({
    data: {
      name: "Cakes",
      createdBy: admin.id,
    },
  });

  const chocolates = await prisma.category.create({
    data: {
      name: "Chocolates",
      createdBy: admin.id,
    },
  });

  const sweets = await prisma.category.create({
    data: {
      name: "Traditional Sweets",
      createdBy: admin.id,
    },
  });

  const giftBoxes = await prisma.category.create({
    data: {
      name: "Gift Boxes",
      createdBy: admin.id,
    },
  });

  // Child categories
  const birthdayCakes = await prisma.category.create({
    data: {
      name: "Birthday Cakes",
      parentId: cakes.id,
      createdBy: admin.id,
    },
  });

  const premiumChocolates = await prisma.category.create({
    data: {
      name: "Premium Chocolates",
      parentId: chocolates.id,
      createdBy: admin.id,
    },
  });

  // --------------------------------------------------
  // PRODUCTS
  // --------------------------------------------------

  const chocolateCake = await prisma.product.create({
    data: {
      title: "Belgian Chocolate Cake",
      description:
        "A rich and moist chocolate cake made with premium Belgian chocolate.",
      price: 89900,
      status: ProductStatus.ACTIVE,

      createdBy: admin.id,

      deliveryInfo: {
        create: {
          title: "Freshly prepared",
          description:
            "Prepared fresh and delivered carefully to preserve quality.",
        },
      },

      highlights: {
        create: [
          {
            label: "Weight",
            value: "1 kg",
            displayOrder: 1,
          },
          {
            label: "Serves",
            value: "8–10 people",
            displayOrder: 2,
          },
          {
            label: "Egg",
            value: "Contains egg",
            displayOrder: 3,
          },
        ],
      },

      details: {
        create: [
          {
            text: "Made with premium Belgian chocolate.",
            displayOrder: 1,
          },
          {
            text: "Best consumed within 2 days.",
            displayOrder: 2,
          },
        ],
      },

      options: {
        create: [
          {
            label: "Size",
            displayOrder: 1,
            values: {
              create: [
                {
                  text: "500 g",
                  priceDelta: -30000,
                  displayOrder: 1,
                },
                {
                  text: "1 kg",
                  priceDelta: 0,
                  displayOrder: 2,
                },
                {
                  text: "2 kg",
                  priceDelta: 70000,
                  displayOrder: 3,
                },
              ],
            },
          },
        ],
      },

      categories: {
        create: [
          {
            categoryId: birthdayCakes.id,
            createdBy: admin.id,
          },
          {
            categoryId: cakes.id,
            createdBy: admin.id,
          },
        ],
      },
    },
  });

  const whiteChocolate = await prisma.product.create({
    data: {
      title: "White Chocolate Cranberry",
      description:
        "Creamy white chocolate combined with sweet cranberries for a balanced flavour.",
      price: 49900,
      status: ProductStatus.ACTIVE,

      createdBy: admin.id,

      deliveryInfo: {
        create: {
          title: "Carefully packed",
          description:
            "Packed securely to protect the chocolates during delivery.",
        },
      },

      highlights: {
        create: [
          {
            label: "Weight",
            value: "250 g",
            displayOrder: 1,
          },
          {
            label: "Chocolate",
            value: "White Chocolate",
            displayOrder: 2,
          },
        ],
      },

      details: {
        create: [
          {
            text: "Creamy white chocolate with cranberry pieces.",
            displayOrder: 1,
          },
          {
            text: "Store in a cool and dry place.",
            displayOrder: 2,
          },
        ],
      },

      categories: {
        create: [
          {
            categoryId: premiumChocolates.id,
            createdBy: admin.id,
          },
          {
            categoryId: chocolates.id,
            createdBy: admin.id,
          },
        ],
      },
    },
  });

  const roseModak = await prisma.product.create({
    data: {
      title: "Rose Modak",
      description:
        "Traditional modak infused with a delicate rose flavour.",
      price: 39900,
      status: ProductStatus.ACTIVE,

      createdBy: admin.id,

      deliveryInfo: {
        create: {
          title: "Made fresh",
          description:
            "Freshly prepared and packed carefully before delivery.",
        },
      },

      highlights: {
        create: [
          {
            label: "Quantity",
            value: "6 pieces",
            displayOrder: 1,
          },
          {
            label: "Type",
            value: "Traditional Sweet",
            displayOrder: 2,
          },
        ],
      },

      details: {
        create: [
          {
            text: "Soft and aromatic rose-flavoured modaks.",
            displayOrder: 1,
          },
        ],
      },

      categories: {
        create: [
          {
            categoryId: sweets.id,
            createdBy: admin.id,
          },
        ],
      },
    },
  });

  const chocolateGiftBox = await prisma.product.create({
    data: {
      title: "Premium Chocolate Gift Box",
      description:
        "A curated assortment of handcrafted chocolates suitable for gifting.",
      price: 129900,
      status: ProductStatus.ACTIVE,

      createdBy: admin.id,

      deliveryInfo: {
        create: {
          title: "Gift-ready packaging",
          description:
            "Packed in premium gift packaging and protected for delivery.",
        },
      },

      highlights: {
        create: [
          {
            label: "Pieces",
            value: "16 pieces",
            displayOrder: 1,
          },
          {
            label: "Packaging",
            value: "Gift Box",
            displayOrder: 2,
          },
        ],
      },

      details: {
        create: [
          {
            text: "A selection of handcrafted chocolates.",
            displayOrder: 1,
          },
          {
            text: "Ideal for birthdays and special occasions.",
            displayOrder: 2,
          },
        ],
      },

      categories: {
        create: [
          {
            categoryId: giftBoxes.id,
            createdBy: admin.id,
          },
          {
            categoryId: chocolates.id,
            createdBy: admin.id,
          },
        ],
      },
    },
  });

  console.log("✅ Seed completed");

  console.log({
    users: {
      admin: admin.id,
      customer: customer.id,
    },
    categories: {
      cakes: cakes.id,
      chocolates: chocolates.id,
      sweets: sweets.id,
      giftBoxes: giftBoxes.id,
      birthdayCakes: birthdayCakes.id,
      premiumChocolates: premiumChocolates.id,
    },
    products: {
      chocolateCake: chocolateCake.id,
      whiteChocolate: whiteChocolate.id,
      roseModak: roseModak.id,
      chocolateGiftBox: chocolateGiftBox.id,
    },
  });
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });