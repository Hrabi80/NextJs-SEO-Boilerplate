# Translation validation

Run `pnpm check:translations` after changing translation catalogs. The development-time script compares `i18n/translations/<namespace>/<locale>.json` against the default locale configured in `i18n/routing.ts`. It adds no runtime validation or production JavaScript.

It checks for missing files, invalid JSON, missing or extra nested keys, empty strings, type mismatches, invalid ICU syntax, and missing or unexpected ICU arguments. ICU parsing reuses the parser already installed through next-intl; plural categories may differ across languages. Locale names and the reference locale are read from the existing next-intl routing configuration.

Add a locale by updating `i18n/routing.ts`, adding its translation file to every namespace, and then running `pnpm check:translations` and `npx tsc --noEmit`. Fix reported paths in the relevant locale catalog; this tool does not translate content or remove extra keys. It validates structure and arguments, not translation quality or whether keys are used in code.

Example success output:

```text
Reference locale: en
Supported locales: en, fr, ar
✓ en — 245 translation keys
✓ fr — 245 translation keys
✓ ar — 245 translation keys
Translation validation passed.
No issues detected.
```
