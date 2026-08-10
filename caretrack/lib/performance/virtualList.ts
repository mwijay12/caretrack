// ─── Virtual list configuration ───────────────────────────────────────────────
// Config constants for list virtualization with TanStack Virtual

export const VIRTUAL_LIST_CONFIG = {
  CHILD_CARD_HEIGHT: 88, // estimated px height per child row
  STAFF_CARD_HEIGHT: 72, // estimated px height per staff row
  AUDIT_ROW_HEIGHT: 80, // estimated px height per audit row

  OVERSCAN_COUNT: 5,
  VIRTUALIZE_THRESHOLD: 20, // only virtualize lists > 20 items
} as const;
