import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main(): Promise<void> {
  const adminCount = await prisma.admin.count();
  if (adminCount > 1) {
    throw new Error("Expected at most one admin account; remove extra accounts before seeding.");
  }

  const username = process.env.SEED_ADMIN_USERNAME?.trim();
  const password = process.env.SEED_ADMIN_PASSWORD;
  if (username || password) {
    if (!username || username.length > 100) {
      throw new Error("Set SEED_ADMIN_USERNAME (1-100 characters) with the admin password.");
    }
    if (!password || password.length < 12 || password.length > 200) {
      throw new Error("Set SEED_ADMIN_PASSWORD (12-200 characters) with the admin username.");
    }

    const passwordHash = await bcrypt.hash(password, 10);
    if (adminCount === 0) {
      await prisma.admin.create({ data: { username, passwordHash } });
    } else {
      const existing = await prisma.admin.findFirstOrThrow();
      await prisma.admin.update({
        where: { id: existing.id },
        data: { username, passwordHash },
      });
    }
  } else if (adminCount === 0) {
    throw new Error("Set SEED_ADMIN_USERNAME and SEED_ADMIN_PASSWORD to create the initial admin.");
  }

  await prisma.businessProfile.upsert({
    where: { id: "main" },
    update: {},
    create: {
      id: "main",
      businessName: "Nur'Qulbi Catering, Snack & Kue Kering",
      tagline: "Serving delicious food since 1994",
      aboutText:
        "Nur'Qulbi Catering, Snack & Kue Kering has been operating since 1994 in Banyumanik, Semarang. We offer snack and boxed meal options for gatherings and special occasions.",
      address: "Jl. Ulin II No. 20, Banyumanik, Semarang",
      operatingHours: "Mon–Sat, 08:00–17:00",
      whatsappNumber: "6285150739030",
      mapsUrl:
        "https://www.google.com/maps/search/?api=1&query=Jl.%20Ulin%20II%20No.%2020%2C%20Banyumanik%2C%20Semarang",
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
      update: {},
      create: product,
    });
  }

  console.log("Seed completed.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
