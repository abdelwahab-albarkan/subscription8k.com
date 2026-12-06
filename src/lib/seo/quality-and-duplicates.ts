import crypto from "crypto";
import { DuplicateStatus, PageStatus, PageType } from "@prisma/client";
import { isValidCountryLanguageCombo } from "@/lib/europe-config";

export interface PageSectionInput {
  heading: string;
  level: "h2" | "h3";
  body: string;
  bullets?: string[];
  table?: { headers: string[]; rows: string[][] };
}

export interface PageFaqInput {
  question: string;
  answer: string;
}

export interface InternalLinkInput {
  anchor: string;
  href: string;
  reason: string;
}

export interface QualityInput {
  fullPath: string;
  countryCode: string;
  languageCode: string;
  hreflangGroup: string;
  pageType: PageType;
  title: string;
  metaDescription: string;
  h1: string;
  intro: string;
  sections: PageSectionInput[];
  faqs: PageFaqInput[];
  internalLinks: InternalLinkInput[];
  heroImageAlt: string;
  canonicalUrl: string;
  structuredData: unknown;
  targetKeywordText: string;
  noindex: boolean;
}

export interface QualityBreakdown {
  originalityScore: number;
  intentScore: number;
  usefulnessScore: number;
  metadataScore: number;
  linksScore: number;
  localizationScore: number;
  technicalScore: number;
  totalScore: number;
  wordCount: number;
  issues: string[];
}

export function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function extractFullPageText(input: {
  h1: string;
  intro: string;
  sections: PageSectionInput[];
  faqs: PageFaqInput[];
}): string {
  const parts: string[] = [input.h1, input.intro];
  for (const s of input.sections) {
    parts.push(s.heading, s.body);
    if (s.bullets?.length) parts.push(s.bullets.join(" "));
    if (s.table) {
      parts.push(s.table.headers.join(" "));
      for (const r of s.table.rows) parts.push(r.join(" "));
    }
  }
  for (const f of input.faqs) {
    parts.push(f.question, f.answer);
  }
  return parts.join(" ");
}

export function countWords(text: string): number {
  const cleaned = text.trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).length;
}

export function computeContentHash(text: string): string {
  const norm = normalizeText(text);
  return crypto.createHash("sha256").update(norm).digest("hex");
}

function fnv1a32(str: string, seed = 0x811c9dc5): number {
  let hash = seed >>> 0;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash >>> 0;
}

const MINHASH_SEEDS = Array.from({ length: 32 }, (_, i) => (0x811c9dc5 + i * 2654435761) >>> 0);

export function computeMinhashSignature(text: string): number[] {
  const words = normalizeText(text).split(" ").filter(Boolean);
  if (words.length < 4) {
    return MINHASH_SEEDS.map((s) => fnv1a32(words.join(" "), s));
  }
  const shingles = new Set<string>();
  for (let i = 0; i <= words.length - 4; i++) {
    shingles.add(`${words[i]} ${words[i + 1]} ${words[i + 2]} ${words[i + 3]}`);
  }
  const sig = new Array<number>(MINHASH_SEEDS.length).fill(0xffffffff);
  for (const shingle of shingles) {
    for (let k = 0; k < MINHASH_SEEDS.length; k++) {
      const h = fnv1a32(shingle, MINHASH_SEEDS[k]);
      if (h < sig[k]) sig[k] = h;
    }
  }
  return sig;
}

export function estimateMinhashSimilarity(sigA: number[], sigB: number[]): number {
  if (!sigA.length || sigA.length !== sigB.length) return 0;
  let matches = 0;
  for (let i = 0; i < sigA.length; i++) {
    if (sigA[i] === sigB[i]) matches++;
  }
  return matches / sigA.length;
}

export function jaccardTokenSimilarity(textA: string, textB: string): number {
  const wordsA = normalizeText(textA).split(" ").filter((w) => w.length > 1);
  const wordsB = normalizeText(textB).split(" ").filter((w) => w.length > 1);
  if (wordsA.length < 4 || wordsB.length < 4) return 0;

  const shinglesA = new Set<string>();
  for (let i = 0; i <= wordsA.length - 4; i++) {
    shinglesA.add(`${wordsA[i]} ${wordsA[i + 1]} ${wordsA[i + 2]} ${wordsA[i + 3]}`);
  }
  const shinglesB = new Set<string>();
  for (let i = 0; i <= wordsB.length - 4; i++) {
    shinglesB.add(`${wordsB[i]} ${wordsB[i + 1]} ${wordsB[i + 2]} ${wordsB[i + 3]}`);
  }

  let intersection = 0;
  for (const s of shinglesA) {
    if (shinglesB.has(s)) intersection++;
  }
  const union = shinglesA.size + shinglesB.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

export function evaluatePageQuality(
  input: QualityInput,
  duplicateStatus: DuplicateStatus,
  similarityScore: number
): QualityBreakdown {
  const issues: string[] = [];
  const fullText = extractFullPageText(input);
  const wordCount = countWords(fullText);

  // 1. Originality (0-25)
  let originalityScore = 25;
  if (duplicateStatus === DuplicateStatus.EXACT_DUPLICATE) {
    originalityScore = 0;
    issues.push("Exact duplicate content hash detected.");
  } else if (duplicateStatus === DuplicateStatus.NEAR_DUPLICATE) {
    originalityScore = Math.max(4, Math.round(25 * (1 - similarityScore)));
    issues.push(`Near-duplicate similarity (${(similarityScore * 100).toFixed(1)}%) exceeds threshold.`);
  } else if (duplicateStatus === DuplicateStatus.CANNIBALIZATION_RISK) {
    originalityScore = 14;
    issues.push("Keyword cannibalization risk within same country and language.");
  } else if (similarityScore > 0.45) {
    originalityScore = 19;
    issues.push(`Moderate content overlap (${(similarityScore * 100).toFixed(1)}%).`);
  }

  // 2. Search Intent Relevance (0-15)
  let intentScore = 0;
  const normKw = normalizeText(input.targetKeywordText);
  const kwTokens = normKw.split(" ").filter((t) => t.length > 2);
  const normTitle = normalizeText(input.title);
  const normH1 = normalizeText(input.h1);
  const normIntro = normalizeText(input.intro);

  const titleMatch = kwTokens.filter((t) => normTitle.includes(t)).length / Math.max(1, kwTokens.length);
  const h1Match = kwTokens.filter((t) => normH1.includes(t)).length / Math.max(1, kwTokens.length);
  const introMatch = kwTokens.filter((t) => normIntro.includes(t)).length / Math.max(1, kwTokens.length);

  intentScore += Math.round(titleMatch * 5);
  intentScore += Math.round(h1Match * 5);
  intentScore += Math.round(introMatch * 5);
  if (intentScore < 11) {
    issues.push("Primary keyword coverage in Title/H1/Intro is weak.");
  }

  // 3. Content Usefulness (0-20)
  let usefulnessScore = 0;
  if (wordCount >= 420) usefulnessScore += 8;
  else if (wordCount >= 280) usefulnessScore += 5;
  else {
    usefulnessScore += 2;
    issues.push(`Low word count (${wordCount} words; target >= 420).`);
  }

  const h2Count = input.sections.filter((s) => s.level === "h2").length;
  if (h2Count >= 3) usefulnessScore += 4;
  else issues.push("Needs at least 3 H2 sections for comprehensive coverage.");

  const hasStructuredElement = input.sections.some((s) => (s.bullets && s.bullets.length >= 3) || s.table);
  if (hasStructuredElement) usefulnessScore += 4;
  else issues.push("Missing structured lists or comparison/spec tables.");

  if (input.faqs.length >= 3) usefulnessScore += 4;
  else issues.push("Needs at least 3 visible, specific FAQs.");

  // 4. Metadata Quality (0-15)
  let metadataScore = 0;
  if (input.title.length >= 32 && input.title.length <= 68) metadataScore += 5;
  else if (input.title.length >= 25 && input.title.length <= 75) metadataScore += 3;
  else issues.push(`Title length (${input.title.length}) outside optimal 32-68 chars.`);

  if (input.metaDescription.length >= 105 && input.metaDescription.length <= 165) metadataScore += 5;
  else if (input.metaDescription.length >= 85 && input.metaDescription.length <= 175) metadataScore += 3;
  else issues.push(`Meta description length (${input.metaDescription.length}) outside optimal 105-165 chars.`);

  if (input.h1.trim().length >= 15 && input.h1 !== input.title) metadataScore += 5;
  else if (input.h1.trim().length >= 15) metadataScore += 4;
  else issues.push("H1 missing or too short.");

  if (duplicateStatus === DuplicateStatus.DUPLICATE_TITLE || duplicateStatus === DuplicateStatus.DUPLICATE_META) {
    metadataScore = Math.max(0, metadataScore - 8);
    issues.push("Duplicate title or meta description detected.");
  }

  // 5. Internal Links (0-10)
  let linksScore = 0;
  if (input.internalLinks.length >= 4) linksScore = 10;
  else if (input.internalLinks.length >= 3) linksScore = 8;
  else {
    linksScore = input.internalLinks.length * 2;
    issues.push("Add at least 3 contextual internal links.");
  }

  // 6. Localization (0-10)
  let localizationScore = 0;
  if (isValidCountryLanguageCombo(input.countryCode, input.languageCode)) {
    localizationScore += 5;
  } else {
    issues.push(`Invalid country/language pairing: ${input.countryCode}/${input.languageCode}`);
  }
  const hasCountryOrLocalSignal = input.sections.length >= 3 && fullText.length > 1500;
  if (hasCountryOrLocalSignal) localizationScore += 5;
  else issues.push("Insufficient localized regional context.");

  // 7. Technical SEO (0-5)
  let technicalScore = 0;
  if (input.canonicalUrl.endsWith(input.fullPath)) technicalScore += 2;
  else issues.push("Canonical URL mismatch.");
  if (input.hreflangGroup.trim().length > 0 && input.heroImageAlt.trim().length > 10) technicalScore += 2;
  else issues.push("Missing hreflang group or descriptive hero image alt text.");
  if (input.structuredData && typeof input.structuredData === "object") technicalScore += 1;
  else issues.push("Missing JSON-LD structured data.");

  if (duplicateStatus === DuplicateStatus.CANONICAL_CONFLICT) {
    technicalScore = 0;
    issues.push("Canonical URL conflict detected.");
  }

  const totalScore = Math.min(
    100,
    Math.max(
      0,
      originalityScore +
        intentScore +
        usefulnessScore +
        metadataScore +
        linksScore +
        localizationScore +
        technicalScore
    )
  );

  return {
    originalityScore,
    intentScore,
    usefulnessScore,
    metadataScore,
    linksScore,
    localizationScore,
    technicalScore,
    totalScore,
    wordCount,
    issues,
  };
}

export function determineRecommendedStatus(
  qualityScore: number,
  duplicateStatus: DuplicateStatus
): { status: PageStatus; noindex: boolean } {
  if (
    duplicateStatus === DuplicateStatus.EXACT_DUPLICATE ||
    duplicateStatus === DuplicateStatus.CANONICAL_CONFLICT
  ) {
    return { status: PageStatus.NOINDEX, noindex: true };
  }
  if (duplicateStatus !== DuplicateStatus.UNIQUE || qualityScore < 85) {
    return { status: PageStatus.REVIEW_QUEUE, noindex: true };
  }
  return { status: PageStatus.APPROVED, noindex: false };
}
