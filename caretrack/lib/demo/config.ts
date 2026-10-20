/**
 * CareTrack Demo & Promo Showcase Configuration
 * Altraware Technologies
 */

import { CONTACT_EMAIL } from "@/lib/auth/roles";

export const DEMO_ENABLED =
  process.env.NEXT_PUBLIC_ENABLE_DEMO !== "false";

export const DEMO_ROLE = "viewer" as const;

export const DEMO_STORAGE_KEY = "caretrack_demo_mode";
export const DEMO_ROLE_KEY = "caretrack_demo_role";
export const DEMO_USER_TYPE_KEY = "caretrack_demo_user_type"; // 'guest' | 'google_evaluator'

export const DEMO_BLOCK_MESSAGE =
  `Hali ya Onyesho (Demo / Promo Mode) ni ya majaribio tu — mabadiliko ya kudumu yamezuiwa ili kulinda data. Ili kutumia CareTrack kikamilifu kwa kituo au taasisi yako, wasiliana na Altraware Technologies kwa ${CONTACT_EMAIL}.`;
