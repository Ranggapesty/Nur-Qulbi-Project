import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const root = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  oxc: {
    jsx: "react-jsx",
  },
  resolve: {
    alias: {
      "@": path.resolve(root, "src"),
    },
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./tests/setup.ts"],
    include: ["tests/**/*.test.{ts,tsx}"],
    restoreMocks: true,
    coverage: {
      provider: "v8",
      reporter: ["text", "html", "lcov"],
      reportsDirectory: "./coverage",
      include: [
        "src/lib/utils.ts",
        "src/lib/social.ts",
        "src/lib/authSession.ts",
        "src/lib/imageUpload.ts",
        "src/lib/imageFilters.ts",
        "src/services/apiClient.ts",
        "src/features/products/hooks/useProducts.ts",
        "src/features/products/hooks/useProduct.ts",
        "src/features/content/hooks/useContent.ts",
        "src/features/auth/hooks/useAuth.ts",
        "src/features/auth/components/AuthGuard.tsx",
        "src/components/organisms/InquiryFormCard.tsx",
        "src/components/organisms/ProductOrderDialog.tsx",
        "src/components/organisms/ProductPickerDialog.tsx",
        "src/components/organisms/ProductForm.tsx",
        "src/app/**/login/page.tsx",
      ],
      exclude: ["tests/**"],
      thresholds: {
        statements: 90,
        branches: 85,
        functions: 90,
        lines: 90,
      },
    },
  },
});
