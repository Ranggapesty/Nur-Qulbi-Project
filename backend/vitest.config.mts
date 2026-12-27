import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    setupFiles: ["./tests/setup.ts"],
    include: ["tests/unit/**/*.test.ts", "tests/contract/**/*.test.ts"],
    coverage: {
      provider: "v8",
      reporter: ["text", "html", "lcov"],
      reportsDirectory: "./coverage",
      include: [
        "src/lib/bcrypt.ts",
        "src/lib/jwt.ts",
        "src/lib/imageStorage.ts",
        "src/middlewares/catalogVersionBump.ts",
        "src/middlewares/errorHandler.ts",
        "src/middlewares/requireAuth.ts",
        "src/modules/auth/auth.service.ts",
        "src/modules/auth/auth.validation.ts",
        "src/modules/certificates/certificates.validation.ts",
        "src/modules/content/content.validation.ts",
        "src/modules/faqs/faqs.validation.ts",
        "src/modules/gallery/gallery.validation.ts",
        "src/modules/inquiries/inquiries.validation.ts",
        "src/modules/products/catalogVersion.ts",
        "src/modules/products/products.service.ts",
        "src/modules/products/products.validation.ts",
        "src/modules/testimonials/testimonials.validation.ts",
        "src/modules/timeline/timeline.validation.ts",
        "src/shared/utils/ApiError.ts",
        "src/shared/utils/response.ts",
        "src/shared/utils/slugify.ts",
      ],
      exclude: ["tests/**", "src/server.ts"],
      thresholds: {
        statements: 90,
        branches: 85,
        functions: 90,
        lines: 90,
      },
    },
  },
});
