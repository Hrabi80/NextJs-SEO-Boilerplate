import type { AnalyticsEventMap, AnalyticsEventName } from "./events";

/** Intentionally inert until an analytics provider and consent-gated integration exist. */
export const trackEvent: <Name extends AnalyticsEventName>(
  name: Name,
  parameters: AnalyticsEventMap[Name],
) => void = () => {
  // V0 does not transmit, persist, queue, or log visitor activity.
};
