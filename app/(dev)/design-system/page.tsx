import { Container, Group, Stack } from "@/components/ui/layout";
import { getTranslations } from "next-intl/server";
import { FormPreview } from "@/components/site/design-system/form-preview";
import { ContentSwitcherPreview } from "@/components/site/design-system/content-switcher-preview";
import { ContentLayoutsPreview } from "@/components/site/design-system/content-layouts-preview";
import { ToastPreview } from "@/components/site/design-system/toast-preview";
import { getContactFieldErrorMessages } from "@/features/contact/contact.page";
import type { Metadata } from "next";
import {
  colorTokens,
  radiusTokens,
  textSizes,
  textSizeClasses,
  colorClasses,
} from "@/lib/design-tokens";
import {
  CSBadge,
  CSButton,
  CSCard,
  CSCheckbox,
  CSChip,
  CSField,
  CSHeading,
  CSIconButton,
  CSInput,
  CSKicker,
  CSLink,
  CSLoader,
  CSLogo,
  CSSection,
  CSSelect,
  CSText,
  CSTextarea,
} from "@/components/ui";

export const metadata: Metadata = {
  title: "Design system preview",
  robots: { index: false, follow: false },
};

const radiusClasses: Record<(typeof radiusTokens)[number], string> = {
  xs: "rounded-xs",
  sm: "rounded-sm",
  md: "rounded-md",
  nav: "rounded-nav",
  lg: "rounded-lg",
  card: "rounded-card",
  xl: "rounded-xl",
  xxl: "rounded-xxl",
  full: "rounded-full",
};

/* Labels and error messages are translated on the server and passed as plain strings. */
async function getFormPreviewProps(locale: "en" | "ar", successMessage: string) {
  const [forms, contact] = await Promise.all([
    getTranslations({ locale, namespace: "Forms" }),
    getTranslations({ locale, namespace: "ContactForm" }),
  ]);
  return {
    locale,
    labels: {
      name: contact("name"),
      email: contact("email"),
      company: contact("company"),
      companyHint: contact("companyHint"),
      message: contact("message"),
      messageHint: contact("messageHint"),
      submit: contact("submit"),
      submitting: forms("submitting"),
    },
    errorMessages: getContactFieldErrorMessages(forms, locale),
    successMessage,
  };
}

export default async function DesignSystemPage() {
  const forms = {
    en: await getFormPreviewProps("en", "Validation passed. Preview only: nothing was sent."),
    ar: await getFormPreviewProps("ar", "تم التحقق بنجاح. معاينة فقط: لم يُرسل شيء."),
  };
  return (
    <main className="bg-canvas text-fg">
      <CSSection spacing="sm">
        <Container className="grid gap-8">
          <CSHeading as="h1" size="h1">
            Design system
          </CSHeading>
          {process.env.NODE_ENV === "development" && (
            <>
              <ContentSwitcherPreview />
              <ContentLayoutsPreview />
            </>
          )}
          <CSKicker>Foundation preview</CSKicker>
          <Stack>
            <h2 className="text-h2">Semantic colors</h2>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              {colorTokens.map((token) => (
                <div
                  key={token}
                  className={`rounded-card border border-line p-4 ${colorClasses[token].bg}`}
                >
                  <span className={colorClasses[token].text}>{token}</span>
                </div>
              ))}
            </div>
          </Stack>
          <CSSection tone="inverse" spacing="sm" className="rounded-card">
            <CSHeading as="h2" size="h2">
              Dark subtree
            </CSHeading>
            <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
              {colorTokens.map((token) => (
                <div
                  key={token}
                  className={`rounded-card border border-line p-4 ${colorClasses[token].bg}`}
                >
                  <span className={colorClasses[token].text}>{token}</span>
                </div>
              ))}
            </div>
          </CSSection>
          <div>
            <h2 className="text-h2">Radii and typography</h2>
            <Group align="stretch" gap="sm" className="mt-4">
              {radiusTokens.map((radius) => (
                <div
                  key={radius}
                  className={`${radiusClasses[radius]} border border-line-strong bg-surface p-4`}
                >
                  {radius}
                </div>
              ))}
            </Group>
            <Stack gap="sm" className="mt-4">
              {textSizes.map((size) => (
                <p key={size} className={`${textSizeClasses[size]} text-fg`}>
                  {size} · The quick brown fox jumps over the lazy dog
                </p>
              ))}
            </Stack>
            <Group align="stretch" gap="sm" className="mt-4">
              {["4", "8", "12", "16", "20", "24", "32", "40", "48", "64", "80", "96", "120"].map(
                (item) => (
                  <span key={item} className="rounded-full bg-surface px-3 py-2 text-label">
                    {item}px
                  </span>
                ),
              )}
            </Group>
          </div>
          <Group gap="sm">
            <CSButton>Primary</CSButton>
            <CSButton variant="secondary">Secondary</CSButton>
            <CSButton variant="inverted">Inverted</CSButton>
            <CSButton variant="outlined">Outlined</CSButton>
            <CSButton variant="ghost">Ghost</CSButton>
            <CSButton size="sm">Small</CSButton>
            <CSButton size="lg">Large</CSButton>
            <CSButton loading>Loading</CSButton>
            <CSButton disabled>Disabled</CSButton>
            <CSButton href="https://example.com">External link</CSButton>
          </Group>
          <Group gap="sm">
            <CSIconButton aria-label="Add">+</CSIconButton>
            <CSIconButton variant="brand" aria-label="Favorite">
              ★
            </CSIconButton>
            <CSLink href="#form" chevron>
              Text link
            </CSLink>
            <CSBadge>Brand badge</CSBadge>
            <CSChip selected>Selected</CSChip>
            <CSChip>Default</CSChip>
            <CSLoader />
            <CSLogo layout="lockup" animated />
            <CSLogo type="secondary" version="mono" animated />
          </Group>
          <div className="grid gap-4 md:grid-cols-2">
            <CSCard bordered>
              <CSHeading as="h3" size="h3">
                Flat card
              </CSHeading>
              <CSText tone="muted">Card uses the shared shape, surface and type tokens.</CSText>
            </CSCard>
            <CSCard tone="surface" padding="sm">
              Surface card
            </CSCard>
            <CSCard tone="inverse">Inverse card</CSCard>
          </div>
          <Stack id="form" className="max-w-xl">
            <h2 className="text-h2">Form fields</h2>
            <CSField id="name" label="Name" required hint="Your public display name.">
              <CSInput placeholder="Jane Doe" />
            </CSField>
            <CSField id="details" label="Details" error="Please add a little more detail.">
              <CSTextarea defaultValue="Too short" />
            </CSField>
            <CSField id="choice" label="Choice">
              <CSSelect defaultValue="">
                <option value="" disabled>
                  Choose one
                </option>
                <option>Option two</option>
              </CSSelect>
            </CSField>
            <CSField id="disabled-field" label="Disabled field" hint="Not editable right now.">
              <CSInput disabled defaultValue="Read only value" />
            </CSField>
            <CSField id="terms" label="Agree to the terms" layout="inline" hint="Required to continue.">
              <CSCheckbox name="terms" />
            </CSField>
            <CSField id="terms-error" label="Agree to the privacy policy" layout="inline" error="Please accept to continue.">
              <CSCheckbox name="privacy" />
            </CSField>
          </Stack>
          <section aria-labelledby="toast-preview-title">
            <h2 id="toast-preview-title" className="text-h2">
              Toasts
            </h2>
            <div className="mt-4">
              <ToastPreview />
            </div>
          </section>
          <div className="grid gap-8 lg:grid-cols-2">
            <section aria-labelledby="form-preview-en-title" className="rounded-card border border-line p-6">
              <h2 id="form-preview-en-title" className="text-h3">
                Server Action form (English)
              </h2>
              <div className="mt-6">
                <FormPreview {...forms.en} idPrefix="preview-en" />
              </div>
            </section>
            <section dir="rtl" lang="ar" aria-labelledby="form-preview-ar-title" className="rounded-card border border-line p-6">
              <h2 id="form-preview-ar-title" className="text-h3">
                نموذج بإجراء خادم (عربي)
              </h2>
              <div className="mt-6">
                <FormPreview {...forms.ar} idPrefix="preview-ar" />
              </div>
            </section>
          </div>
          <Stack dir="rtl" lang="ar" className="rounded-card bg-surface p-6">
            <CSHeading as="h2" size="h2">
              معاينة عربية
            </CSHeading>
            <CSText>تصميم يدعم اتجاه الكتابة من اليمين إلى اليسار.</CSText>
            <Group wrap="nowrap" align="stretch" gap="sm">
              <CSButton>إجراء أساسي</CSButton>
              <CSLink href="#form" chevron>
                رابط
              </CSLink>
            </Group>
          </Stack>
        </Container>
      </CSSection>
    </main>
  );
}
