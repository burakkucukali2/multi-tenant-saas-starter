export type AnalyticsProperties = Record<string, unknown>;

export function initAnalytics() {}

export function trackEvent(event: string, properties?: AnalyticsProperties) {
  void event;
  void properties;
}

export function identifyUser(userId: string, traits?: AnalyticsProperties) {
  void userId;
  void traits;
}

export function resetUser() {}
