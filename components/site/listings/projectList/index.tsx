import { Grid } from "@/components/ui/layout";
import { CSDefaultCard, CSDefaultCardProps } from "../../cards/DefaultCard";

export type WorkProject = {
  sector: string;
  title: string;
  description: string;
  tags: string[];
  href: string;
  image: string;
};

type ProjectListProps = {
  projects: WorkProject[];
  linkLabel: string;
  placeholder?: { title: string; hint: string };
  prefetch?: boolean;
  className?: string;
} & Pick<CSDefaultCardProps, "headingAs">;

export function ProjectList({
  projects,
  linkLabel,
  placeholder,
  headingAs,
  prefetch,
  className,
}: ProjectListProps) {
  return (
    <Grid component="ul" gap="lg" className={className}>
      {projects.map((project) => (
        <Grid.Col key={project.href} component="li" span={{ sm: 6, lg: 4 }}>
          <CSDefaultCard
            eyebrow={project.sector}
            title={project.title}
            description={project.description}
            tags={project.tags}
            href={project.href}
            image={project.image}
            linkLabel={linkLabel}
            mediaPlaceholder={placeholder}
            headingAs={headingAs}
            prefetch={prefetch}
          />
        </Grid.Col>
      ))}
    </Grid>
  );
}
