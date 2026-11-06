import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // Tests skip CSS by default; themes.test.ts reads the theme colors to check they stay readable.
    css: { include: [/themes\.css/] },
  },
});
