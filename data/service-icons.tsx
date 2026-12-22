import type { ReactNode } from "react";
import {
  CSBrowserIcon,
  CSCloudIcon,
  CSCodeIcon,
  CSLayersIcon,
  CSSparkleIcon,
  CSTrendIcon,
} from "@/components/ui";
import type { ServiceId } from "@/data/services";

/** Outline icon shown with each service wherever services are listed. */
export const serviceIcons: Record<ServiceId, ReactNode> = {
  software: <CSCodeIcon />,
  web: <CSBrowserIcon />,
  seo: <CSTrendIcon />,
  cms: <CSLayersIcon />,
  saas: <CSCloudIcon />,
  ai: <CSSparkleIcon />,
};
