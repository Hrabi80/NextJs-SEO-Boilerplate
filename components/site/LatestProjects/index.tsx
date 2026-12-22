import { cn } from "@/lib/cn";
import { Container, Group } from "@/components/ui/layout";
import { CSArrow, CSButton, CSSection } from "@/components/ui";
import { CSTitleContent } from "@/components/site/headers/titleContent";
import { ProjectList, type WorkProject } from "@/components/site/listings/projectList";

export type LatestProjectsProps = {
  title: string;
  projects: WorkProject[];
  /** Label for each project card's case-study link. */
  linkLabel: string;
  /** "View all" call to action under the list. */
  viewAll: { label: string; href: string };
  /** Unique id linking the section landmark to its heading. */
  titleId: string;
  kicker?: string;
  intro?: string;
  /** Anchor target, for example for an in-page link. */
  id?: string;
  className?: string;
};

/** Section previewing a few portfolio projects with a link to the full portfolio. */
export function LatestProjects({
  title,
  projects,
  linkLabel,
  viewAll,
  titleId,
  kicker,
  intro,
  id,
  className,
}: LatestProjectsProps) {
  if (projects.length === 0) return null;

  return (
    <CSSection
      id={id}
      spacing="md"
      aria-labelledby={titleId}
      className={cn(id && "scroll-mt-24", className)}
    >
      <Container>
        <CSTitleContent titleId={titleId} kicker={kicker} title={title} intro={intro} />
        <ProjectList
          projects={projects}
          linkLabel={linkLabel}
          headingAs="h3"
          prefetch={false}
          className="mt-12"
        />
        <Group wrap="nowrap" align="stretch" justify="center" gap={0} className="mt-12">
          <CSButton href={viewAll.href} variant="outlined" iconRight={<CSArrow size={16} />}>
            {viewAll.label}
          </CSButton>
        </Group>
      </Container>
    </CSSection>
  );
}
