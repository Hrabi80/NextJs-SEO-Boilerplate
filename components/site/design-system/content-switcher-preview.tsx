import Image from "next/image"
import {
  CSArrow,
  CSButton,
  CSEyebrow,
  CSHeading,
  CSText,
} from "@/components/ui"
import {
  CSContentSwitcher,
  type CSContentSwitcherItem,
} from "@/components/ui/content-switcher"
import { Stack } from "@/components/ui/layout"
import { getPathname } from "@/i18n/navigation"
import { ContentSwitcherRtlPreview } from "./content-switcher-rtl-preview"

const services = getPathname({ locale: "en", href: "/services" })
const portfolio = getPathname({ locale: "en", href: "/portfolio" })
const cms = getPathname({ locale: "en", href: "/cms-solutions" })
const process = getPathname({ locale: "en", href: "/process" })
const contact = getPathname({ locale: "en", href: "/contact" })
function PreviewMedia({ src, alt }: { src: string; alt: string }) {
  return (
    <Image
      fill
      sizes="(min-width: 1024px) 460px, (min-width: 768px) 45vw, 90vw"
      className="object-cover"
      src={src}
      alt={alt}
    />
  )
}

function PreviewAction({ children, href }: { children: string; href: string }) {
  return (
    <CSButton
      href={href}
      variant="outlined"
      size="sm"
      className="border-line-strong!"
      iconRight={<CSArrow />}
    >
      {children}
    </CSButton>
  )
}

const items = [
  {
    value: "automation",
    label: "Put repetitive work on autopilot",
    tags: ["AI agents", "Integrations"],
    panel: {
      media: <PreviewMedia src="/content-workspace-cms-solutions.png" alt="" />,
      eyebrow: "Automation",
      title: "Give your team time back.",
      description:
        "Connect your tools and automate the handoffs that take time away from customers and projects.",
      links: [
        { label: "Explore our services", href: services },
        { label: "How we collaborate", href: process },
      ],
      actions: <PreviewAction href={contact}>Discuss a workflow</PreviewAction>,
    },
  },
  {
    value: "products",
    label: "Launch a new software product",
    tags: ["SaaS", "Marketplaces", "MVPs"],
    panel: {
      media: (
        <PreviewMedia
          src="/images/landingPage/cs-hero-build-together-v1.svg"
          alt=""
        />
      ),
      eyebrow: "Product engineering",
      title: "Launch a product built to grow.",
      description:
        "Start with the workflows your customers need and build a platform you can extend as demand grows.",
      links: [
        {
          label: "See how we work",
          href: process,
        },
        {
          label: "Explore software services",
          href: services,
        },
      ],
      actions: (
        <PreviewAction href={portfolio}>View selected work</PreviewAction>
      ),
    },
  },
  {
    value: "websites",
    label: "Create a better website",
    tags: ["Web development", "Content management"],
    panel: {
      media: (
        <PreviewMedia
          src="/hero-cms-solutions.png"
          alt=""
        />
      ),
      eyebrow: "Websites and CMS",
      title: "Give your content room to grow.",
      description:
        "Build a fast, multilingual site with a publishing workflow your team can manage day to day.",
      links: [
        { label: "CMS solutions", href: cms },
      ],
      actions: <PreviewAction href={contact}>Plan your website</PreviewAction>,
    },
  },
  {
    value: "operations",
    label: "Improve the tools your operations team relies on",
    tags: ["Internal tools", "Dashboards", "Modernization"],
    panel: {
      media: (
        <PreviewMedia
          src="/content-workspace-cms-solutions.png"
          alt=""
        />
      ),
      eyebrow: "Business software",
      title: "Make daily operations easier to run.",
      description:
        "Bring scattered data, reporting and approvals together in one workspace shaped around your team.",
      links: [
        { label: "Software engineering", href: services },
        { label: "Our project process", href: process },
      ],
      actions: (
        <PreviewAction href={contact}>Discuss an internal tool</PreviewAction>
      ),
    },
  },
  {
    value: "planning",
    label: "Plan the next release of an existing product",
    tags: ["Discovery", "Technical review"],
    panel: {
      media: (
        <PreviewMedia
          src="/images/landingPage/cs-hero-build-together-v1.svg"
          alt=""
        />
      ),
      eyebrow: "Project planning",
      title: "Decide what to build next.",
      description:
        "Review the current product, work through the riskiest assumptions and choose a practical next release.",
      links: [
        { label: "Our project process", href: process },
        { label: "Browse completed projects", href: portfolio },
      ],
      actions: (
        <PreviewAction href={contact}>Talk through your project</PreviewAction>
      ),
    },
  },
] satisfies readonly CSContentSwitcherItem[]

export function ContentSwitcherPreview() {
  return (
    <Stack gap="xl" className="mx-auto w-full max-w-4xl">
      <section
        id="content-switcher"
        aria-labelledby="content-switcher-title"
        className="scroll-mt-6"
      >
        <CSContentSwitcher
          label="Project goals"
          items={items}
          defaultValue="products"
          heading={
            <Stack gap="sm">
              <CSEyebrow>Our expertise</CSEyebrow>
              <CSHeading
                id="content-switcher-title"
                size="h2"
                className="max-w-sm text-balance"
              >
                Where would you like to take your business?
              </CSHeading>
            </Stack>
          }
          intro={
            <CSText tone="muted" className="max-w-md">
              Start with your goal. Explore practical ways to launch a product,
              reach customers or make daily work easier.
            </CSText>
          }
        />
      </section>
      <ContentSwitcherRtlPreview />
    </Stack>
  )
}
