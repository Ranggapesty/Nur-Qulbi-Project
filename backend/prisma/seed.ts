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

  // Placeholder images are intentionally generic. Replace them via the admin
  // dashboard with real photos before launch.
  const placeholder = (label: string, w = 800, h = 600) =>
    `https://placehold.co/${w}x${h}/00704A/FFFFFF?text=${encodeURIComponent(label)}`;

  const profileCreate = {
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
    historyText:
      "Perjalanan Nur'Qulbi Catering dimulai pada tahun 1994 dari dapur rumah di Banyumanik, Semarang. Berawal dari pesanan snack dan kue kering untuk acara keluarga, kepercayaan pelanggan tumbuh dari mulut ke mulut. Kini Nur'Qulbi melayani snack box, nasi kotak, kue kering, hingga paket prasmanan untuk berbagai acara. Setiap hidangan tetap dibuat dengan resep keluarga dan bahan pilihan.",
    establishedYear: 1994,
    ownerName: "Ibu Nur Qulbi",
    ownerTitle: "Pendiri & Pemilik",
    ownerMessage:
      "Assalamualaikum dan terima kasih telah berkunjung. Sejak 1994 kami berkomitmen menyajikan hidangan yang lezat, higienis, dan dibuat sepenuh hati untuk setiap momen Anda. Semoga Nur'Qulbi dapat terus menemani acara dan kebahagiaan keluarga Anda.",
    ownerPhotoUrl: placeholder("Foto Owner", 600, 700),
  };

  // Only fill the new landing fields on re-seed so existing contact data stays intact.
  await prisma.businessProfile.upsert({
    where: { id: "main" },
    update: {
      historyText: profileCreate.historyText,
      establishedYear: profileCreate.establishedYear,
      ownerName: profileCreate.ownerName,
      ownerTitle: profileCreate.ownerTitle,
      ownerMessage: profileCreate.ownerMessage,
      ownerPhotoUrl: profileCreate.ownerPhotoUrl,
    },
    create: profileCreate,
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
      name: "Paket Nasi Kotak Premium",
      slug: "paket-nasi-kotak-premium",
      category: "boxed-meal",
      price: 35000,
      description: "Nasi, dua lauk protein, sayur, buah, dan air mineral.",
      minOrder: 20,
      calories: 820,
      sortOrder: 2,
    },
    {
      name: "Paket Prasmanan Acara",
      slug: "paket-prasmanan-acara",
      category: "buffet",
      price: 35000,
      description: "Paket prasmanan untuk acara dengan menu beragam.",
      minOrder: 25,
      calories: 620,
      sortOrder: 3,
    },
    {
      name: "Paket Catering Keluarga",
      slug: "paket-catering-keluarga",
      category: "catering",
      price: 45000,
      description: "Paket catering harian untuk keluarga dan kantor.",
      minOrder: 15,
      calories: 700,
      sortOrder: 4,
    },
    {
      name: "Paket Acara Syukuran",
      slug: "paket-acara-syukuran",
      category: "event-package",
      price: 40000,
      description: "Paket lengkap untuk syukuran, tumpeng mini, dan lauk pendamping.",
      minOrder: 20,
      calories: 750,
      sortOrder: 5,
    },
    {
      name: "Kue Kering Assortment",
      slug: "kue-kering-assortment",
      category: "dry-cake",
      price: 75000,
      description: "Assortment kue kering premium untuk hari raya.",
      minOrder: 10,
      calories: 340,
      sortOrder: 6,
    },
    {
      name: "Kue Kering Nastar",
      slug: "kue-kering-nastar",
      category: "dry-cake",
      price: 65000,
      description: "Nastar lembut dengan selai nanas buatan sendiri.",
      minOrder: 10,
      calories: 320,
      sortOrder: 7,
    },
    {
      name: "Snack Box Nusantara",
      slug: "snack-box-nusantara",
      category: "snack",
      price: 25000,
      description: "Risoles ragout, lemper ayam, kue lapis pandan, dan tartlet buah.",
      minOrder: 30,
      calories: 340,
      sortOrder: 8,
    },
    {
      name: "Snack Box Premium",
      slug: "snack-box-premium",
      category: "snack",
      price: 35000,
      description: "Pilihan snack premium dengan kue basah dan kue kering.",
      minOrder: 30,
      calories: 420,
      sortOrder: 9,
    },
    {
      name: "Tumpeng Mini",
      slug: "tumpeng-mini",
      category: "other",
      price: 150000,
      description: "Tumpeng mini lengkap dengan lauk pendamping untuk syukuran.",
      minOrder: 1,
      calories: 900,
      sortOrder: 10,
    },
  ];

  for (const product of products) {
    await prisma.product.upsert({
      where: { slug: product.slug },
      update: {},
      create: product,
    });
  }

  const timeline = [
    {
      id: "tl-1994",
      year: 1994,
      title: "Awal Berdiri",
      description:
        "Nur'Qulbi dimulai dari dapur rumah di Banyumanik dengan pesanan snack dan kue kering untuk acara keluarga.",
      sortOrder: 1,
    },
    {
      id: "tl-2005",
      year: 2005,
      title: "Dapur Produksi Sendiri",
      description:
        "Membuka dapur produksi khusus untuk menjaga kualitas dan kebersihan setiap pesanan.",
      sortOrder: 2,
    },
    {
      id: "tl-2015",
      year: 2015,
      title: "Melayani Acara Besar",
      description:
        "Mulai dipercaya menangani paket prasmanan dan nasi kotak untuk acara kantor dan hajatan.",
      sortOrder: 3,
    },
    {
      id: "tl-2020",
      year: 2020,
      title: "Menjangkau Lebih Banyak Pelanggan",
      description:
        "Pesanan daring meningkat dan Nur'Qulbi mulai melayani pengiriman snack box ke berbagai wilayah Semarang.",
      sortOrder: 4,
    },
    {
      id: "tl-2024",
      year: 2024,
      title: "30 Tahun Berkarya",
      description:
        "Merayakan tiga dekade kepercayaan pelanggan dengan komitmen rasa dan pelayanan yang konsisten.",
      sortOrder: 5,
    },
  ];

  for (const event of timeline) {
    await prisma.timelineEvent.upsert({
      where: { id: event.id },
      update: {},
      create: event,
    });
  }

  const certificates = [
    {
      id: "cert-halal",
      title: "Sertifikat Halal",
      issuer: "Majelis Ulama Indonesia",
      issuedYear: 2020,
      imageUrl: placeholder("Sertifikat Halal", 600, 800),
      sortOrder: 1,
    },
    {
      id: "cert-pirt",
      title: "Izin PIRT",
      issuer: "Dinas Kesehatan",
      issuedYear: 2019,
      imageUrl: placeholder("Izin PIRT", 600, 800),
      sortOrder: 2,
    },
    {
      id: "cert-higiene",
      title: "Laik Higiene Sanitasi",
      issuer: "Dinas Kesehatan Kota Semarang",
      issuedYear: 2022,
      imageUrl: placeholder("Laik Higiene", 600, 800),
      sortOrder: 3,
    },
  ];

  for (const certificate of certificates) {
    await prisma.certificate.upsert({
      where: { id: certificate.id },
      update: {},
      create: certificate,
    });
  }

  const testimonials = [
    {
      id: "tst-1",
      name: "Ibu Rina",
      event: "Arisan Keluarga",
      rating: 5,
      message:
        "Snack box-nya rapi, rasanya enak, dan tepat waktu. Semua tamu arisan suka. Terima kasih Nur'Qulbi!",
      photoUrl: placeholder("Foto Pembeli 1", 300, 300),
      sortOrder: 1,
    },
    {
      id: "tst-2",
      name: "Bapak Andi",
      event: "Syukuran Kantor",
      rating: 5,
      message:
        "Pesan nasi kotak untuk acara kantor, porsinya pas dan pelayanannya ramah. Akan pesan lagi.",
      photoUrl: placeholder("Foto Pembeli 2", 300, 300),
      sortOrder: 2,
    },
    {
      id: "tst-3",
      name: "Ibu Sari",
      event: "Hari Raya",
      rating: 5,
      message:
        "Kue keringnya renyah dan tidak terlalu manis. Cocok untuk hampers keluarga.",
      photoUrl: placeholder("Foto Pembeli 3", 300, 300),
      sortOrder: 3,
    },
    {
      id: "tst-4",
      name: "Bapak Joko",
      event: "Acara Keluarga",
      rating: 5,
      message:
        "Prasmanannya lengkap dan enak. Proses pemesanan mudah dan admin cepat merespons.",
      photoUrl: placeholder("Foto Pembeli 4", 300, 300),
      sortOrder: 4,
    },
  ];

  for (const testimonial of testimonials) {
    await prisma.testimonial.upsert({
      where: { id: testimonial.id },
      update: {},
      create: { ...testimonial, isPublished: true },
    });
  }

  const faqs = [
    {
      id: "faq-1",
      question: "Bagaimana cara memesan?",
      answer:
        "Pilih menu pada halaman ini, tentukan jumlah pesanan, lalu lanjutkan ke WhatsApp atau isi formulir peminat. Admin akan mengonfirmasi ketersediaan dan total harga.",
      sortOrder: 1,
    },
    {
      id: "faq-2",
      question: "Berapa minimal pemesanan?",
      answer:
        "Minimal pemesanan berbeda tiap menu. Sebagian besar snack box dan nasi kotak minimal 20–30 box, sedangkan kue kering minimal 10 paket.",
      sortOrder: 2,
    },
    {
      id: "faq-3",
      question: "Apakah bisa kirim ke luar kota Semarang?",
      answer:
        "Pengiriman utama di area Semarang. Untuk luar kota, silakan hubungi admin terlebih dahulu untuk menyesuaikan jadwal dan biaya pengiriman.",
      sortOrder: 3,
    },
    {
      id: "faq-4",
      question: "Berapa lama sebelumnya harus memesan?",
      answer:
        "Disarankan memesan minimal 3–7 hari sebelum acara. Untuk pesanan besar atau hari raya, sebaiknya lebih awal agar jadwal produksi tersedia.",
      sortOrder: 4,
    },
    {
      id: "faq-5",
      question: "Apakah produk sudah bersertifikat halal?",
      answer:
        "Ya, kami menggunakan bahan halal dan telah memiliki sertifikat halal serta izin PIRT. Sertifikat dapat dilihat pada bagian Sertifikat di halaman ini.",
      sortOrder: 5,
    },
  ];

  for (const faq of faqs) {
    await prisma.faqItem.upsert({
      where: { id: faq.id },
      update: {},
      create: faq,
    });
  }

  const gallery = [
    {
      id: "gal-1",
      imageUrl: placeholder("Foto Pembeli 1", 700, 500),
      caption: "Pesanan arisan keluarga",
      sortOrder: 1,
    },
    {
      id: "gal-2",
      imageUrl: placeholder("Foto Pembeli 2", 700, 500),
      caption: "Snack box acara kantor",
      sortOrder: 2,
    },
    {
      id: "gal-3",
      imageUrl: placeholder("Foto Pembeli 3", 700, 500),
      caption: "Paket kue kering hari raya",
      sortOrder: 3,
    },
    {
      id: "gal-4",
      imageUrl: placeholder("Foto Pembeli 4", 700, 500),
      caption: "Nasi kotak syukuran",
      sortOrder: 4,
    },
    {
      id: "gal-5",
      imageUrl: placeholder("Foto Pembeli 5", 700, 500),
      caption: "Prasmanan acara keluarga",
      sortOrder: 5,
    },
    {
      id: "gal-6",
      imageUrl: placeholder("Foto Pembeli 6", 700, 500),
      caption: "Pesanan tumpeng mini",
      sortOrder: 6,
    },
  ];

  for (const item of gallery) {
    await prisma.gallery.upsert({
      where: { id: item.id },
      update: {},
      create: item,
    });
  }

  const inquiries = [
    {
      id: "inq-demo-1",
      name: "Bapak Andi",
      phone: "6281234567890",
      productName: "Paket Nasi Kotak Standar",
      quantity: 30,
      eventDate: "2026-01-15",
      message: "Mohon info total harga dan pengiriman ke kantor di Banyumanik.",
      source: "landing",
      status: "new",
    },
    {
      id: "inq-demo-2",
      name: "Ibu Dewi",
      phone: "6289876543210",
      productName: "Kue Kering Assortment",
      quantity: 15,
      eventDate: "2026-02-01",
      message: "Apakah bisa custom isi kue kering untuk hampers?",
      source: "landing",
      status: "contacted",
    },
  ];

  for (const inquiry of inquiries) {
    await prisma.inquiry.upsert({
      where: { id: inquiry.id },
      update: {},
      create: inquiry,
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
