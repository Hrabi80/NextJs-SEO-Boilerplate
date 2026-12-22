import type { TopicId } from "@/data/seo-topics";
import type { Locale } from "@/lib/locales";
import type { Project } from "@/data/projects";

type ProjectSlug = Project["slug"];

/*
 * Structured, typed article content. Articles are plain data: no HTML strings,
 * no Markdown parsing. Reusable components render each block as semantic HTML.
 *
 * `THref` is the link target type. Content files use `ArticleLinkTarget` (logical
 * routes and article ids); the feature mapper resolves them to locale-specific URLs
 * before rendering, so presentation components only ever receive `string` hrefs.
 */

/** Logical internal routes an article may link to. Localized by next-intl at render time. */
export type ArticleInternalRoute =
  | "/"
  | "/services"
  | "/about"
  | "/cms-solutions"
  | "/process"
  | "/contact"
  | "/portfolio"
  | "/articles";

export type ArticleLinkTarget =
  /** Absolute external URL; opens in a new tab with `rel="noopener noreferrer"`. */
  | string
  /** A site page, localized to the article's language. */
  | { route: ArticleInternalRoute }
  /** Another article, resolved to its slug in the article's language. */
  | { article: string }
  /** A portfolio case study, by its project slug from `data/projects.ts`. */
  | { project: ProjectSlug };

export type InlineNode<THref = ArticleLinkTarget> =
  | string
  | { type: "strong"; text: string }
  | { type: "em"; text: string }
  /** Inline code, technical identifiers, or Latin terms that must stay left-to-right. */
  | { type: "code"; text: string }
  | { type: "link"; text: string; href: THref };

/** A run of text. A plain string is shorthand for a single text node. */
export type RichText<THref = ArticleLinkTarget> = string | readonly InlineNode<THref>[];

export type ArticleBlock<THref = ArticleLinkTarget> =
  /** Highlighted opening paragraph. Use once, as the first block. */
  | { type: "intro"; text: RichText<THref> }
  | { type: "paragraph"; text: RichText<THref> }
  /**
   * Level 2 for main sections (listed in "On this page"), level 3 for subsections. The page
   * title is the only h1. Section anchors are generated from the text; set `id` to keep an
   * anchor stable if the heading is reworded after publication.
   */
  | { type: "heading"; level: 2 | 3; text: string; id?: string; purpose?: "references" }
  | { type: "list"; ordered?: boolean; items: readonly RichText<THref>[] }
  | { type: "quote"; text: RichText<THref>; cite?: string }
  | { type: "image"; src: string; width: number; height: number; alt: string; caption?: string }
  /**
   * Short, left-to-right code sample. `language` enables light syntax highlighting for
   * the languages listed in `ArticleCodeLanguage`; other values render as plain text.
   */
  | { type: "code"; code: string; language?: ArticleCodeLanguage; caption?: string }
  /** Data table. `caption` names the table; `head` holds the column headers. */
  | {
      type: "table";
      caption: string;
      head: readonly RichText<THref>[];
      rows: readonly (readonly RichText<THref>[])[];
    };

/** Languages a code block may declare. Highlighting covers the common ones; see `ArticleContent/highlight.ts`. */
export type ArticleCodeLanguage = "ts" | "tsx" | "js" | "json" | "css" | "bash" | "http" | "text";

export type ArticleFaqItem = { question: string; answer: string };

/**
 * Primary category of an article. The ordered list lives in `data/articles/categories.ts`;
 * localized labels live in the Articles translations under `categories`.
 */
export type ArticleCategory = "web-development" | "seo" | "cms" | "ai";

/** A genuine author. Use the organization when no individual author is credited. */
export type ArticleAuthor = { type: "organization" } | { type: "person"; name: string; url?: string };

export type ArticleCoverImage = {
  /** Path under `public/`. */
  src: string;
  /** Intrinsic size, used to reserve space and prevent layout shift. */
  width: number;
  height: number;
  /**
   * How the image fills fixed-ratio card frames. `cover` (default) crops photos to fill;
   * `contain` shows illustrations and screenshots whole on the brand background.
   */
  fit?: "cover" | "contain";
};

/** Everything that changes per language. */
export type ArticleTranslation = {
  /** URL segment for this language. Lowercase words separated by hyphens; may use the locale's script. */
  slug: string;
  title: string;
  /** One or two sentences, used on cards and as the meta description fallback. */
  description: string;
  coverAlt: string;
  content: readonly ArticleBlock[];
  faq: readonly ArticleFaqItem[];
  seo?: {
    /** Overrides `title` in the document title and social metadata. */
    title?: string;
    /** Overrides `description` in the meta description and social metadata. */
    description?: string;
  };
};

/** Language-independent article facts plus one entry per available translation. */
export type ArticleDefinition = {
  /** Stable identifier shared by every translation. Never change it once published. */
  id: string;
  /** ISO calendar date, `YYYY-MM-DD`. */
  publishedAt: string;
  /** ISO calendar date of the last meaningful update, when there has been one. */
  updatedAt?: string;
  author: ArticleAuthor;
  category: ArticleCategory;
  topics?: { about?: readonly TopicId[]; mentions?: readonly TopicId[] };
  coverImage: ArticleCoverImage;
  /** A missing locale means the article is not available in that language. */
  translations: Partial<Record<Locale, ArticleTranslation>>;
};
