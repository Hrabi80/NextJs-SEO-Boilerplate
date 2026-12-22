import { Container, Flex, Grid, GridCol, Group, Stack } from "@/components/ui/layout";
import { LayoutClientPreview } from "@/components/site/design-system/layout-client-preview";
import { CSSection } from "@/components/ui";

export default function LayoutPrimitivesPage() {
  return (
    <main>
      <CSSection spacing="sm" aria-labelledby="layout-preview-title">
        <Container>
          <Stack>
            <h1 id="layout-preview-title">Layout primitives</h1>
            <div>
              <Flex
                component="section"
                id="responsive-flex"
                aria-label="Responsive flex"
                direction={{ xl: "row-reverse", xs: "column", sm: "row" }}
                justify={{ md: "center" }}
                inline={{ sm: true, lg: false }}
                gap={{ xl: "2rem", xs: "sm", md: "lg" }}
                rowGap={{ sm: 0, xl: "xs" }}
                columnGap={{ lg: "var(--cs-space-10)" }}
              >
                <span>First</span>
                <span>Second</span>
              </Flex>
            </div>
            <Stack component="ul" id="default-stack" aria-label="Default stack">
              <li>First</li>
              <li>Second</li>
            </Stack>
            <Flex
              id="styling"
              direction="column"
              align="stretch"
              gap="xl"
              className="flex-row items-center gap-2"
              style={{ rowGap: 5 }}
            >
              <span>Tailwind and inline overrides</span>
            </Flex>
            <Group id="wrapping-group" gap="xs" className="w-40">
              <span className="w-24 shrink-0">First</span>
              <span className="w-24 shrink-0">Second</span>
            </Group>
            <Group
              id="growing-group"
              grow={{ xs: true, md: false }}
              gap="md"
              wrap="nowrap"
              className="w-64"
            >
              <span>Short</span>
              <span>Longer item</span>
              <span>Also short</span>
            </Group>
            <Group
              id="intrinsic-group"
              grow
              preventGrowOverflow={false}
              wrap="nowrap"
              className="w-64"
            >
              <span>Short</span>
              <span>Substantially longer</span>
            </Group>
            <Group id="nested-group" grow gap="md" className="w-64">
              <Group grow gap="xs">
                <span>One</span>
                <span>Two</span>
              </Group>
              <>
                <Grid gap={0}>
                  <Grid.Col>Three</Grid.Col>
                </Grid>
                <span>Four</span>
              </>
            </Group>
            <Grid
              id="grid"
              align="stretch"
              gap="md"
              gutter="xl"
              rowGap="sm"
              columnGap={{ sm: "lg" }}
            >
              <Grid.Col id="first-track" span={{ sm: 4 }} className="h-16">
                First
              </Grid.Col>
              <Grid.Col id="second-track" span={{ sm: 4 }} align="center" className="h-8">
                Second
              </Grid.Col>
              <Grid.Col id="third-track" span={{ sm: 4 }} className="h-16">
                Third
              </Grid.Col>
            </Grid>
            <Grid id="five-tracks" columns={5} gutter="sm" grow={{ xs: true, lg: false }}>
              <Grid.Col span={2}>Two</Grid.Col>
              <Grid.Col span={3}>Three</Grid.Col>
              <Grid.Col id="growing-track" span={{ xs: 2, lg: "content" }}>
                Last
              </Grid.Col>
            </Grid>
            <Grid id="ordered-grid" columns={24} justify="center" className="w-64">
              <Grid.Col span={6} order={{ xs: 2, md: -1 }}>
                First in DOM
              </Grid.Col>
              <Grid.Col span={6}>Second in DOM</Grid.Col>
            </Grid>
            <Grid id="ltr-grid" columns={24} gutter={16}>
              <Grid.Col id="ltr-offset" span={6} offset={{ xs: 0, md: 6 }}>
                Offset
              </Grid.Col>
            </Grid>
            <Grid id="rtl-grid" columns={24} gutter={16} dir="rtl" lang="ar">
              <Grid.Col id="rtl-offset" span={6} offset={{ xs: 0, md: 6 }}>
                إزاحة
              </Grid.Col>
              <Grid.Col span={18} offset={{ xs: 0, md: 99 }}>
                <Grid id="nested-grid">
                  <Grid.Col span={6}>نصف</Grid.Col>
                  <Grid.Col span={6}>نصف</Grid.Col>
                </Grid>
              </Grid.Col>
            </Grid>
            <Grid id="auto-grid" grow gap="sm">
              <Grid.Col id="content-track" span="content">
                Content
              </Grid.Col>
              <Grid.Col id="auto-track" span={{ xs: "auto", lg: 6 }}>
                Flexible
              </Grid.Col>
            </Grid>
            <Grid id="percentage-grid" columns={5} columnGap="5%" className="w-64">
              <Grid.Col span={2} className="wrap-anywhere">
                {"LongUnbrokenText".repeat(8)}
              </Grid.Col>
              <GridCol span={3}>Three</GridCol>
            </Grid>
            <Grid id="invalid-grid" columns={0}>
              <Grid.Col span={-1} offset={100}>
                Default track
              </Grid.Col>
              <Grid.Col span={100} offset={2.5}>
                Clamped track
              </Grid.Col>
            </Grid>
            <LayoutClientPreview />
          </Stack>
        </Container>
      </CSSection>
    </main>
  );
}
