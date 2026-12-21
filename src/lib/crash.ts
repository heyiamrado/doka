import * as Sentry from '@sentry/react-native';

const dsn = process.env.EXPO_PUBLIC_SENTRY_DSN;

const hidden = /\/(invites|join)\/[^/?#]+/g;

export const scrub = (url: string) => url.split(/[?#]/)[0]?.replace(hidden, '/$1/…') ?? '';

export function startCrashReports() {
  if (!dsn) return;
  Sentry.init({
    dsn,
    sendDefaultPii: false,
    attachScreenshot: false,
    tracesSampleRate: 0,
    beforeBreadcrumb: (crumb) => {
      if (crumb.category === 'console') return null;
      const url = crumb.data?.url;
      return typeof url === 'string' ? { ...crumb, data: { ...crumb.data, url: scrub(url) } } : crumb;
    },
    beforeSend: (event) => {
      delete event.user;
      if (event.request?.url) event.request.url = scrub(event.request.url);
      return event;
    },
  });
}

export function report(error: unknown) {
  if (dsn) Sentry.captureException(error);
}
