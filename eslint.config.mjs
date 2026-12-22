import { dirname } from "path";
import { fileURLToPath } from "url";
import { FlatCompat } from "@eslint/eslintrc";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

const eslintConfig = [
  ...compat.extends("next/core-web-vitals", "next/typescript"),
  {
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "lucide-react",
              message:
                "KittyBooth forbids external icon libraries. Create a unique custom SVG in src/components/icons/ and register it in REGISTRY.md.",
            },
            {
              name: "@heroicons/react",
              message:
                "KittyBooth forbids external icon libraries. Create a unique custom SVG in src/components/icons/ and register it in REGISTRY.md.",
            },
            {
              name: "react-icons",
              message:
                "KittyBooth forbids external icon libraries. Create a unique custom SVG in src/components/icons/ and register it in REGISTRY.md.",
            },
          ],
          patterns: [
            {
              group: ["@heroicons/*", "react-icons/*"],
              message:
                "KittyBooth forbids external icon libraries. Create a unique custom SVG in src/components/icons/ and register it in REGISTRY.md.",
            },
          ],
        },
      ],
    },
  },
];

export default eslintConfig;
