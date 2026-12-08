import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main(): Promise<void> {
  const username = process.env.SEED_ADMIN_USERNAME || "admin";
  const password = process.env.SEED_ADMIN_PASSWORD || "admin123";

  const passwordHash = await bcrypt.hash(password, 10);

  await prisma.admin.upsert({
    where: { username },
    update: { passwordHash },
    create: { username, passwordHash },
  });

  await prisma.content.upsert({
    where: { id: "main" },
    update: {},
    create: {
      id: "main",
      businessName: "Nur'Qulbi Catering, Snack & Kue Kering",
      tagline: "Serving delicious food since 1994",
      aboutText:
        "Nur'Qulbi Catering, Snack & Kue Kering has been operating since 1994 in Banyumanik, Semarang. We provide catering, snacks, dry cakes, boxed meals, and event or buffet packages.",
      address: "Jl. Ulin II No. 20, Banyumanik, Semarang",
      operatingHours: "Mon–Sat, 08:00–17:00",
      whatsappNumber: "6281234567890",
      mapsUrl: "https://maps.google.com/?q=Banyumanik+Semarang",
      instagramUrl: null,
      tiktokUrl: null,
      linktreeUrl: null,
      websiteUrl: null,
    },
  });

  const products = [
    {
      name: "Paket Nasi Kotak Standar",
      slug: "paket-nasi-kotak-standar",
      category: "boxed-meal",
      price: 25000,
      description: "Nasi, lauk utama, sayur, sambal, dan kerupuk.",
      minOrder: 20,
      calories: 680,
      sortOrder: 1,
    },
    {
      name: "Paket Prasmanan Acara",
      slug: "paket-prasmanan-acara",
      category: "buffet",
      price: 35000,
      description: "Paket prasmanan untuk acara dengan menu beragam.",
      minOrder: 25,
      calories: 620,
      sortOrder: 2,
    },
    {
      name: "Kue Kering Assortment",
      slug: "kue-kering-assortment",
      category: "dry-cake",
      price: 75000,
      description: "Assortment kue kering premium untuk hari raya.",
      minOrder: 10,
      calories: 340,
      sortOrder: 3,
    },
    {
      name: "Snack Box Nusantara",
      slug: "snack-box-nusantara",
      category: "snack",
      price: 25000,
      description: "Risoles ragout, lemper ayam, kue lapis pandan, dan tartlet buah.",
      minOrder: 30,
      calories: 340,
      sortOrder: 4,
    },
  ];

  for (const product of products) {
    await prisma.product.upsert({
      where: { slug: product.slug },
      update: {
        name: product.name,
        category: product.category,
        price: product.price,
        description: product.description,
        minOrder: product.minOrder,
        calories: product.calories,
        sortOrder: product.sortOrder,
      },
      create: product,
    });
  }

  console.log("✅ Seed completed");
  console.log(`   Admin: ${username} / ${password}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
