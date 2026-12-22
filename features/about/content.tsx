import type { ReactNode } from "react";
import { getTranslations } from "next-intl/server";
import { CSCodeIcon, CSCycleIcon, CSLayersIcon } from "@/components/ui";
import type { CSFlowStep } from "@/components/site/FlowSteps";
import type { CSNumberedListItem } from "@/components/site/cards/NumberedListCard";
import type { CSHugeCardsItem } from "@/components/site/HugeCards";
import type { CSNumberedCardsItem } from "@/components/site/NumberedCards";
import type { Locale } from "@/lib/locales";

/** Stable identifiers for the About page lists, in display order. */
const flowStepIds = ["roadmap", "engineering", "iteration"] as const;
const commitmentIds = ["purpose", "collaboration", "longevity"] as const;
const statementIds = ["mission", "vision"] as const;
const featuredValueIds = ["collaboration", "understanding"] as const;
const supportingValueIds = ["quality", "transparency", "evolution"] as const;
const approachStepIds = ["understand", "codesign", "build", "validate", "evolve"] as const;

type FlowStepId = (typeof flowStepIds)[number];

const flowIcons: Record<FlowStepId, ReactNode> = {
  roadmap: <CSLayersIcon size={20} />,
  engineering: <CSCodeIcon size={20} />,
  iteration: <CSCycleIcon size={20} />,
};

/** Alternate blue and orange accents: blue first, orange second. */
const alternateTone = (index: number) => (index % 2 === 0 ? "brand" : "accent");

/** Localized About page lists, mapped to the props expected by the site components. */
export async function getAboutContent(locale: Locale) {
  const t = await getTranslations({ locale, namespace: "About" });

  const flowSteps: CSFlowStep[] = flowStepIds.map((id) => ({
    title: t(`hero.flow.${id}.title`),
    text: t(`hero.flow.${id}.text`),
    status: id === "iteration" ? undefined : t(`hero.flow.${id}.status`),
    icon: flowIcons[id],
    tone: id === "engineering" ? "accent" : "brand",
  }));

  const commitments: CSNumberedListItem[] = commitmentIds.map((id) => ({
    title: t(`who.commitments.${id}.title`),
    text: t(`who.commitments.${id}.text`),
  }));

  const statements: CSHugeCardsItem[] = statementIds.map((id, index) => ({
    id,
    label: t(`drive.${id}.label`),
    title: t(`drive.${id}.statement`),
    note: t(`drive.${id}.note`),
    tone: alternateTone(index),
  }));

  const featuredValues: CSNumberedCardsItem[] = featuredValueIds.map((id, index) => ({
    title: t(`values.items.${id}.title`),
    text: t(`values.items.${id}.text`),
    note: t(`values.items.${id}.note`),
    tone: alternateTone(index),
  }));

  const supportingValues: CSNumberedCardsItem[] = supportingValueIds.map((id) => ({
    title: t(`values.items.${id}.title`),
    text: t(`values.items.${id}.text`),
  }));

  const approachSteps: CSNumberedCardsItem[] = approachStepIds.map((id) => ({
    label: t(`approach.steps.${id}.stage`),
    title: t(`approach.steps.${id}.title`),
    text: t(`approach.steps.${id}.text`),
    note: t(`approach.steps.${id}.note`),
    // The final step looks beyond delivery, so it takes the orange accent.
    tone: id === "evolve" ? "accent" : "brand",
  }));

  return {
    flowSteps,
    paragraphs: t.raw("who.paragraphs") as string[],
    commitments,
    statements,
    featuredValues,
    supportingValues,
    approachSteps,
  };
}
