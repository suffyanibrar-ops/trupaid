export type SeoBaselineRow = { title: string; description: string; canonical: string; h1: string; status: number };
export type SeoSnapshot = Record<string, SeoBaselineRow>;

const valueDiff = (field: string, url: string, before: string | number, after: string | number) =>
  `${field} changed: \`${url}\` — previous: ${JSON.stringify(before)}; current: ${JSON.stringify(after)}`;

export function compareSeoBaseline(previous: SeoSnapshot, current: SeoSnapshot, complete: boolean) {
  if (!complete) return { compared: false, regressions: [] as string[] };
  const regressions: string[] = [];
  for (const [url, before] of Object.entries(previous)) {
    const now = current[url];
    if (!now) {
      regressions.push(`removed: \`${url}\` — previous status ${before.status}; absent from complete crawl`);
      continue;
    }
    if (now.status !== before.status && now.status !== 200) regressions.push(valueDiff("status", url, before.status, now.status));
    if (before.title && before.title !== now.title) regressions.push(valueDiff("title", url, before.title, now.title));
    if (before.description && before.description !== now.description) regressions.push(valueDiff("description", url, before.description, now.description));
    if (before.canonical && before.canonical !== now.canonical) regressions.push(valueDiff("canonical", url, before.canonical, now.canonical));
    if (before.h1 && before.h1 !== now.h1) regressions.push(valueDiff("H1", url, before.h1, now.h1));
  }
  return { compared: true, regressions };
}

export function isCompleteSeoCrawl(options: {
  expectedPages: number;
  pages: { status: number }[];
  expectedRedirects: number;
  redirects: { status: number; destinationStatus: number; chain: boolean }[];
}) {
  return options.expectedPages > 0 && options.pages.length === options.expectedPages &&
    options.pages.every((page) => page.status === 200) &&
    options.redirects.length === options.expectedRedirects &&
    options.redirects.every((item) => (item.status === 301 || item.status === 308) && item.destinationStatus === 200 && !item.chain);
}

export function canUpdateSeoBaseline(options: { live: boolean; complete: boolean; count: number }) {
  return options.live && options.complete && options.count > 0;
}
