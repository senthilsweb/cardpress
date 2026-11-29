/** How the assistant works for one brand. An administrator sets it. */
export interface BrandAssistant {
  tier: string;
  checks: boolean;
  rounds: number;
  /** What the brand may spend in a month, in cents; 0 is no amount of its own. */
  monthCents: number;
  alertPercent: number;
}
/** A tier: what it is called, who writes with which model, and whether the assistant offers it. */
export interface Tier { id: string; name: string; about?: string; offered: boolean; models: { role: string; model: string }[] }
/** Where a monthly amount stands. `level` is "alert" past the alert percentage and "used" when nothing is left. */
export interface BudgetStatus { month: string; monthCents: number; spentCents: number; alertPercent?: number; level?: "alert" | "used" }
export interface BrandAssistantView { settings: BrandAssistant; defaults: BrandAssistant; saved: boolean; tiers: Tier[]; tierGone?: string; budget: BudgetStatus }
/** The server's own rules for the assistant, across every brand. */
export interface AssistantSettings { monthCents: number; /** Each person's monthly amount for brands without one; 0 is none. */ personCents: number }
export interface AssistantView { settings: AssistantSettings; defaults: AssistantSettings; saved: boolean; budget: BudgetStatus; tiers: Tier[] }
export const MAX_SERVER_MONTH_CENTS = 10000000;

/** How much of the amount is spent, from 0 to 100, for a bar. */
export const spentShare = (b: BudgetStatus) => (b.monthCents > 0 ? Math.min(100, Math.round((b.spentCents * 100) / b.monthCents)) : 0);

const ROLE_LABELS: Record<string, string> = { coordinator: "Coordinator", post: "Posts", article: "Articles", greeting: "Greetings" };
/** A role as the screen says it; one the app does not know is shown as it came. */
export const roleName = (role: string) => ROLE_LABELS[role] ?? role;
/** The roles of these tiers, in the order they first appear. */
export const tierRoles = (tiers: Tier[]) => [...new Set(tiers.flatMap((t) => t.models.map((m) => m.role)))];

export const ROUND_CHOICES = [1, 2, 3, 4, 5] as const;
export const ALERT_CHOICES = [50, 60, 70, 75, 80, 85, 90, 95] as const;
export const MAX_MONTH_CENTS = 100000;

/** The amount as typed: "25" or "25.50"; empty for none. */
export const amountText = (cents: number) => (cents > 0 ? (cents % 100 === 0 ? String(cents / 100) : (cents / 100).toFixed(2)) : "");

/** What was typed as cents: 0 for nothing, NaN for what is not an amount. */
export function amountCents(text: string): number {
  const t = text.trim();
  if (t === "") return 0;
  if (!/^\d+(\.\d{1,2})?$/.test(t)) return Number.NaN;
  return Math.round(Number(t) * 100);
}

/** Why these cannot be saved, or null. The server checks again. */
export function assistantProblem(s: BrandAssistant): string | null {
  if (!Number.isInteger(s.rounds) || s.rounds < 1 || s.rounds > 5) return "Rounds: 1 to 5.";
  if (!Number.isInteger(s.monthCents) || s.monthCents < 0 || s.monthCents > MAX_MONTH_CENTS) return `Monthly budget: up to ${MAX_MONTH_CENTS / 100}, or empty for none.`;
  if (s.alertPercent < 50 || s.alertPercent > 95) return "Alert: 50 to 95 percent.";
  return null;
}
