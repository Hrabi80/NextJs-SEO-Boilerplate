# Twitter/X card metadata

`createPageMetadata()` generates the Twitter card fields from the page title, description, and image already supplied for Open Graph:

```ts
twitter: {
  card: "summary_large_image",
  title,
  description,
  images,
  ...twitter,
}
```

This creates a large-image card using the same page content, avoiding separate repeated title, description, and image values. If the page has a custom `image`, that image is shared; otherwise the helper uses `/opengraph-image.png`. The optional `twitter` input is for a verified `site` or `creator` handle only. It is spread last so a caller can override a Twitter-specific field when an actual use case requires it.

For a normal page, do not pass `twitter`:

```ts
return createPageMetadata({ locale, href: "/portfolio", title, description });
```

For a page with a verified account attribution:

```ts
return createPageMetadata({
  locale,
  href: "/portfolio",
  title,
  description,
  twitter: { site: "@verifiedBrandAccount" },
});
```

Do not invent a handle or supply the same data twice. Keep the shared title, description, image, and card defaults unless a real platform-specific requirement calls for an override.
