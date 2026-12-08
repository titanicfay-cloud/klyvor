export type PlanId =
  | "free"
  | "productivity"
  | "professional"
  | "business"
  | "all_access"
  | "team"
  | "business_plus";

export type BillingInterval = "monthly" | "yearly";

export interface Entitlements {
  plan_id: PlanId;
  max_projects: number;
  max_clients: number;
  max_documents: number;
  can_use_rich_text: boolean;
  can_use_attachments: boolean;
  max_storage_bytes: number;
}

export const PLAN_NAMES: Record<PlanId, string> = {
  free: "Free",
  productivity: "Productivity",
  professional: "Professional",
  business: "Business",
  all_access: "All-Access",
  team: "Team",
  business_plus: "Business Plus",
};

/**
 * Canonical prices for every KLYVOR pricing surface and server action.
 * Future plans deliberately have no price and cannot be purchased yet.
 */
export const PLAN_PRICING: Record<
  PlanId,
  {
    monthly: number | null;
    yearly: number | null;
    availableForPurchase: boolean;
  }
> = {
  free: {
    monthly: 0,
    yearly: 0,
    availableForPurchase: true,
  },
  productivity: {
    monthly: 5,
    yearly: 50,
    availableForPurchase: true,
  },
  professional: {
    monthly: 9,
    yearly: 90,
    availableForPurchase: true,
  },
  business: {
    monthly: 19,
    yearly: 190,
    availableForPurchase: true,
  },
  all_access: {
    monthly: null,
    yearly: null,
    availableForPurchase: false,
  },
  team: {
    monthly: null,
    yearly: null,
    availableForPurchase: false,
  },
  business_plus: {
    monthly: null,
    yearly: null,
    availableForPurchase: false,
  },
};

export const PLAN_CONFIG: Record<PlanId, Entitlements> = {
  free: {
    plan_id: "free",
    max_projects: 3,
    max_clients: 3,
    max_documents: 10,
    can_use_rich_text: false,
    can_use_attachments: false,
    max_storage_bytes: 0,
  },
  productivity: {
    plan_id: "productivity",
    max_projects: 999999,
    max_clients: 3,
    max_documents: 999999,
    can_use_rich_text: true,
    can_use_attachments: true,
    max_storage_bytes: 500 * 1024 * 1024,
  },
  professional: {
    plan_id: "professional",
    max_projects: 999999,
    max_clients: 20,
    max_documents: 999999,
    can_use_rich_text: true,
    can_use_attachments: true,
    max_storage_bytes: 2 * 1024 * 1024 * 1024,
  },
  business: {
    plan_id: "business",
    max_projects: 999999,
    max_clients: 999999,
    max_documents: 999999,
    can_use_rich_text: true,
    can_use_attachments: true,
    max_storage_bytes: 5 * 1024 * 1024 * 1024,
  },
  all_access: {
    plan_id: "all_access",
    max_projects: 999999,
    max_clients: 999999,
    max_documents: 999999,
    can_use_rich_text: true,
    can_use_attachments: true,
    max_storage_bytes: 10 * 1024 * 1024 * 1024,
  },
  team: {
    plan_id: "team",
    max_projects: 999999,
    max_clients: 999999,
    max_documents: 999999,
    can_use_rich_text: true,
    can_use_attachments: true,
    max_storage_bytes: 50 * 1024 * 1024 * 1024,
  },
  business_plus: {
    plan_id: "business_plus",
    max_projects: 999999,
    max_clients: 999999,
    max_documents: 999999,
    can_use_rich_text: true,
    can_use_attachments: true,
    max_storage_bytes: 100 * 1024 * 1024 * 1024,
  },
};

export type ToolId =
  | "tasks"
  | "documents"
  | "calculator"
  | "time-tracker"
  | "projects"
  | "clients"
  | "proposals"
  | "resumes"
  | "invoices"
  | "expenses";

export const TOOL_REQUIRED_PLAN: Record<ToolId, PlanId> = {
  tasks: "free",
  documents: "free",
  calculator: "free",
  "time-tracker": "productivity",
  projects: "professional",
  clients: "professional",
  proposals: "professional",
  resumes: "professional",
  invoices: "business",
  expenses: "business",
};

export const PLAN_ORDER: PlanId[] = [
  "free",
  "productivity",
  "professional",
  "business",
  "all_access",
  "team",
  "business_plus",
];

export function canAccessTool(userPlan: PlanId, tool: ToolId): boolean {
  const required = TOOL_REQUIRED_PLAN[tool];
  return PLAN_ORDER.indexOf(userPlan) >= PLAN_ORDER.indexOf(required);
}

export function getRequiredPlanName(tool: ToolId): string {
  return PLAN_NAMES[TOOL_REQUIRED_PLAN[tool]];
}

export function getPlanPrice(
  planId: PlanId,
  interval: BillingInterval
): number | null {
  return PLAN_PRICING[planId][interval];
  }
