export type AnalyticsEventName =
  | "contact_form_submit"
  | "contact_message_copy"
  | "whatsapp_click"
  | "email_copy"
  | "email_click"
  | "social_click"
  | "project_code_click"
  | "project_demo_click"
  | "project_quote_click";

export type AnalyticsEventParams = Record<
  string,
  string | number | boolean | undefined
>;

type AnalyticsWindow = Window & {
  gtag?: (
    command: "event",
    eventName: string,
    params?: AnalyticsEventParams,
  ) => void;
  dataLayer?: Array<Record<string, unknown>>;
  plausible?: (
    eventName: string,
    options?: { props?: AnalyticsEventParams },
  ) => void;
  umami?: {
    track?: (eventName: string, params?: AnalyticsEventParams) => void;
  };
};

/**
 * Neutral conversion event dispatcher.
 * Forwards standardized events only if an analytics provider (GA4, GTM,
 * Plausible, or Umami) is already present on the page, without injecting
 * any third-party script.
 */
export function trackEvent(
  name: AnalyticsEventName,
  params?: AnalyticsEventParams,
): void {
  if (typeof window === "undefined") return;

  const win = window as AnalyticsWindow;

  try {
    if (typeof win.gtag === "function") {
      win.gtag("event", name, params);
    } else if (Array.isArray(win.dataLayer)) {
      win.dataLayer.push({ event: name, ...params });
    }

    if (typeof win.plausible === "function") {
      win.plausible(name, params ? { props: params } : undefined);
    }

    if (typeof win.umami?.track === "function") {
      win.umami.track(name, params);
    }

    window.dispatchEvent(
      new CustomEvent("portfolio:analytics", {
        detail: { name, params: params ?? {} },
      }),
    );
  } catch {
    // Analytics must never interrupt user navigation or interactions
  }
}
