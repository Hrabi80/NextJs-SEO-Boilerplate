import { registerHooks } from "node:module";

// Node's native ESM loader needs the extensions that the Next.js bundler supplies
// for next-intl. Use the real navigation code and the actual route configuration.
export const nextImports = registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === "next/navigation" || specifier === "next/link") {
      return nextResolve(`${specifier}.js`, context);
    }
    return nextResolve(specifier, context);
  },
});
