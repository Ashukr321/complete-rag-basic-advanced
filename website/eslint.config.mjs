import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier";

const eslintConfig = [
  ...nextVitals,
  ...nextTs,
  prettier,
  {
    // `({ node, ...props })` drops react-markdown's node prop before spreading onto DOM elements.
    rules: { "@typescript-eslint/no-unused-vars": ["error", { ignoreRestSiblings: true }] },
  },
  {
    ignores: [".next/**", "out/**", "build/**", "next-env.d.ts", "public/sw.js"],
  },
];

export default eslintConfig;
