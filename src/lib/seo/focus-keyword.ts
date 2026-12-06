export const FOCUS_KEYWORD_H1 = "European 4K Streaming";

/**
 * Ensures the primary focus keyword appears cleanly in every H1 heading
 * without mutating persisted database SEO metadata or quality scores.
 */
export function withFocusKeywordH1(heading: string): string {
  const trimmed = heading.trim();
  if (!trimmed) {
    return FOCUS_KEYWORD_H1;
  }
  if (/european 4k streaming/i.test(trimmed)) {
    return trimmed;
  }
  return `${FOCUS_KEYWORD_H1} — ${trimmed}`;
}
