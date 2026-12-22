import type Work from "@/i18n/translations/work/en.json";
import type { ProjectDefinition } from "@/types/project";

export type ProjectKey = keyof typeof Work.projects;
export type Project = ProjectDefinition & { key: ProjectKey };

export const projects: readonly Project[] = [];
