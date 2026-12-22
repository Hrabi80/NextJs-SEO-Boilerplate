import Image from "next/image"
import {
  CSContentMedia,
  CSStickyContent,
} from "@/components/ui/content-layouts"
import { CSContentTimeline } from "@/components/ui/content-timeline"
import { CSCard, CSEyebrow, CSHeading, CSText } from "@/components/ui"
import { Grid, Stack } from "@/components/ui/layout"

const stages = [
  {
    id: "discover",
    title: "Discovery",
    text: "Map the booking journey from pickup search to confirmation.",
  },
  {
    id: "build",
    title: "Build",
    text: "Release the core flow with inventory and pricing rules in place.",
  },
  {
    id: "rollout",
    title: "Rollout",
    text: "Track completed bookings and refine the experience with real usage.",
  },
]

export function ContentLayoutsPreview() {
  return (
    <Stack gap="var(--cs-space-16)" className="mx-auto w-full max-w-4xl py-8">
      <section
        id="content-media"
        aria-labelledby="content-media-title"
        className="scroll-mt-6"
      >
        <CSContentMedia
          direction="mediaContent"
          mobileOrder="contentMedia"
          ratio={{ md: "1:1", xl: "7:5" }}
          eyebrow="Booking example"
          title={
            <span id="content-media-title">
              A simpler way to book a transfer
            </span>
          }
          description="A single booking flow lets travelers request private transfers and gives dispatch teams the trip details they need."
          media={
            <Image
              src="/images/landingPage/cs-hero-build-together-v1.svg"
              alt="Two collaborator pointers in a software workspace with a rising growth chart"
              width={1280}
              height={760}
              className="h-auto w-full rounded-card"
            />
          }
        >
          <CSText size="body-sm">
            Travelers can choose a pickup point and check the available options
            from their phone.
          </CSText>
        </CSContentMedia>
      </section>

      <section
        id="sticky-content"
        aria-labelledby="sticky-content-title"
        className="scroll-mt-6"
      >
        <CSStickyContent
          ratio={{ md: "1:1", lg: "1:2" }}
          offset="lg"
          stickyLabel="Delivery process overview"
          sticky={
            <CSCard bordered tone="surface" className="grid gap-3">
              <CSEyebrow>Delivery process</CSEyebrow>
              <CSHeading id="sticky-content-title" size="h2">
                From idea to rollout
              </CSHeading>
              <CSText tone="muted">
                Three stages for turning a booking concept into a service people
                can use.
              </CSText>
            </CSCard>
          }
        >
          <Stack component="ol" gap="md" role="list">
            {stages.map(({ id, title, text }, index) => (
              <li key={id}>
                <CSCard bordered className="grid min-h-48 content-start gap-3">
                  <CSText size="label" tone="accent">
                    {index + 1}
                  </CSText>
                  <CSHeading as="h3" size="h4">
                    {title}
                  </CSHeading>
                  <CSText tone="muted">{text}</CSText>
                </CSCard>
              </li>
            ))}
          </Stack>
        </CSStickyContent>
      </section>

      <section
        id="bento-grid"
        aria-labelledby="bento-grid-title"
        className="scroll-mt-6"
      >
        <CSHeading id="bento-grid-title" size="h2" className="mb-6">
          What the platform connects
        </CSHeading>
        <Grid
          mode="tracks"
          columns={{ xs: 1, sm: 2, md: 4 }}
          gap={{ xs: "sm", md: "md" }}
        >
          <Grid.Col span={{ md: 2 }} rowSpan={{ md: 2 }}>
            <CSCard
              tone="surface"
              bordered
              className="grid h-full min-h-48 content-center gap-3"
            >
              <CSEyebrow>Booking</CSEyebrow>
              <CSHeading as="h3" size="h3">
                Plan the whole trip
              </CSHeading>
              <CSText tone="muted">
                Check pickup times and transfer options from one place.
              </CSText>
            </CSCard>
          </Grid.Col>
          <Grid.Col span={{ md: 2 }}>
            <CSCard bordered className="h-full">
              <CSHeading as="h3" size="h4">
                Trip details
              </CSHeading>
              <CSText tone="muted">
                Keep the route, time, and passenger count together.
              </CSText>
            </CSCard>
          </Grid.Col>
          <Grid.Col span={{ sm: 1 }}>
            <CSCard bordered className="h-full">
              <CSHeading as="h3" size="h4">
                Pricing
              </CSHeading>
              <CSText tone="muted">Show the fare up front.</CSText>
            </CSCard>
          </Grid.Col>
          <Grid.Col span={{ sm: 1 }}>
            <CSCard bordered className="h-full">
              <CSHeading as="h3" size="h4">
                Dispatch
              </CSHeading>
              <CSText tone="muted">Share confirmed bookings.</CSText>
            </CSCard>
          </Grid.Col>
        </Grid>
      </section>

      <section
        id="content-timeline"
        aria-labelledby="content-timeline-title"
        className="scroll-mt-6"
      >
        <CSHeading id="content-timeline-title" size="h2" className="mb-6">
          Project milestones
        </CSHeading>
        <CSContentTimeline
          orientation={{ md: "horizontal" }}
          items={stages.map(({ id, title, text }) => ({
            id,
            content: (
              <Stack gap="xs">
                <CSHeading as="h3" size="h4">
                  {title}
                </CSHeading>
                <CSText tone="muted">{text}</CSText>
              </Stack>
            ),
          }))}
        />
      </section>
    </Stack>
  )
}
