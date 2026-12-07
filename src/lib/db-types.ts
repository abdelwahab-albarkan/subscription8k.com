export const SearchIntent = {
  COMMERCIAL: "COMMERCIAL",
  TRANSACTIONAL: "TRANSACTIONAL",
  INFORMATIONAL: "INFORMATIONAL",
  NAVIGATIONAL: "NAVIGATIONAL",
} as const;
export type SearchIntent = (typeof SearchIntent)[keyof typeof SearchIntent];

export const PageType = {
  COUNTRY_SERVICE: "COUNTRY_SERVICE",
  DEVICE_COMPATIBILITY: "DEVICE_COMPATIBILITY",
  SUPPORTED_APP: "SUPPORTED_APP",
  SETUP_GUIDE: "SETUP_GUIDE",
  TROUBLESHOOTING: "TROUBLESHOOTING",
  SUBSCRIPTION_PLAN: "SUBSCRIPTION_PLAN",
  COMPARISON: "COMPARISON",
  COUNTRY_FAQ: "COUNTRY_FAQ",
  TECH_GUIDE: "TECH_GUIDE",
  SUPPORT_TOPIC: "SUPPORT_TOPIC",
} as const;
export type PageType = (typeof PageType)[keyof typeof PageType];

export const PageStatus = {
  DRAFT: "DRAFT",
  REVIEW_QUEUE: "REVIEW_QUEUE",
  APPROVED: "APPROVED",
  PUBLISHED: "PUBLISHED",
  MERGED: "MERGED",
  NOINDEX: "NOINDEX",
  REJECTED: "REJECTED",
} as const;
export type PageStatus = (typeof PageStatus)[keyof typeof PageStatus];

export const DuplicateStatus = {
  UNIQUE: "UNIQUE",
  NEAR_DUPLICATE: "NEAR_DUPLICATE",
  EXACT_DUPLICATE: "EXACT_DUPLICATE",
  DUPLICATE_TITLE: "DUPLICATE_TITLE",
  DUPLICATE_META: "DUPLICATE_META",
  CANNIBALIZATION_RISK: "CANNIBALIZATION_RISK",
  CANONICAL_CONFLICT: "CANONICAL_CONFLICT",
} as const;
export type DuplicateStatus = (typeof DuplicateStatus)[keyof typeof DuplicateStatus];

export const JobStatus = {
  PENDING: "PENDING",
  RUNNING: "RUNNING",
  COMPLETED: "COMPLETED",
  FAILED: "FAILED",
} as const;
export type JobStatus = (typeof JobStatus)[keyof typeof JobStatus];

// eslint-disable-next-line @typescript-eslint/no-namespace
export namespace Prisma {
  export type InputJsonValue =
    | string
    | number
    | boolean
    | null
    | { [key: string]: InputJsonValue | undefined }
    | InputJsonValue[];
  export type JsonValue = InputJsonValue;
  export type SeoPageWhereInput = Record<string, unknown>;
  export type KeywordWhereInput = Record<string, unknown>;
}
