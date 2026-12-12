-- Rename existing tables and columns in place to preserve all stored data.
-- Rollback: reverse these table, column, constraint, and index renames in reverse order.
ALTER TABLE "Admin" RENAME TO admins;
ALTER TABLE admins RENAME COLUMN "passwordHash" TO password_hash;
ALTER TABLE admins RENAME COLUMN "createdAt" TO created_at;
ALTER TABLE admins RENAME COLUMN "updatedAt" TO updated_at;
ALTER TABLE admins RENAME CONSTRAINT "Admin_pkey" TO admins_pkey;
ALTER INDEX "Admin_username_key" RENAME TO admins_username_key;

ALTER TABLE "Product" RENAME TO products;
ALTER TABLE products RENAME COLUMN "imageUrl" TO image_url;
ALTER TABLE products RENAME COLUMN "minOrder" TO min_order;
ALTER TABLE products RENAME COLUMN "sortOrder" TO sort_order;
ALTER TABLE products RENAME COLUMN "isPublished" TO is_published;
ALTER TABLE products RENAME COLUMN "createdAt" TO created_at;
ALTER TABLE products RENAME COLUMN "updatedAt" TO updated_at;
ALTER TABLE products RENAME CONSTRAINT "Product_pkey" TO products_pkey;
ALTER INDEX "Product_slug_key" RENAME TO products_slug_key;
ALTER INDEX "Product_isPublished_sortOrder_idx"
  RENAME TO products_is_published_sort_order_idx;

ALTER TABLE "Gallery" RENAME TO gallery_images;
ALTER TABLE gallery_images RENAME COLUMN "imageUrl" TO image_url;
ALTER TABLE gallery_images RENAME COLUMN "sortOrder" TO sort_order;
ALTER TABLE gallery_images RENAME COLUMN "createdAt" TO created_at;
ALTER TABLE gallery_images RENAME COLUMN "updatedAt" TO updated_at;
ALTER TABLE gallery_images RENAME CONSTRAINT "Gallery_pkey" TO gallery_images_pkey;
ALTER INDEX "Gallery_sortOrder_idx" RENAME TO gallery_images_sort_order_idx;

ALTER TABLE "Content" RENAME TO business_profile;
ALTER TABLE business_profile RENAME COLUMN "businessName" TO business_name;
ALTER TABLE business_profile RENAME COLUMN "aboutText" TO about_text;
ALTER TABLE business_profile RENAME COLUMN "operatingHours" TO operating_hours;
ALTER TABLE business_profile RENAME COLUMN "whatsappNumber" TO whatsapp_number;
ALTER TABLE business_profile RENAME COLUMN "mapsUrl" TO maps_url;
ALTER TABLE business_profile RENAME COLUMN "instagramUrl" TO instagram_url;
ALTER TABLE business_profile RENAME COLUMN "tiktokUrl" TO tiktok_url;
ALTER TABLE business_profile RENAME COLUMN "linktreeUrl" TO linktree_url;
ALTER TABLE business_profile RENAME COLUMN "websiteUrl" TO website_url;
ALTER TABLE business_profile RENAME COLUMN "createdAt" TO created_at;
ALTER TABLE business_profile RENAME COLUMN "updatedAt" TO updated_at;
ALTER TABLE business_profile RENAME CONSTRAINT "Content_pkey" TO business_profile_pkey;
