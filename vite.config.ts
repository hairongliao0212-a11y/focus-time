import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // Tests skip CSS by default; themes.test.ts reads the theme and art style colors to check they stay readable.
    css: { include: [/themes\.css/, /\/style\.css/, /art\/.*\.css/] },
  },
});
