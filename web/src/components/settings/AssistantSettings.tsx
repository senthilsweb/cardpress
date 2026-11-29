import { useCallback, useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Pane } from "@/components/ui/pane";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { api, type ApiInfo } from "@/lib/api";
import { amountCents, amountText, MAX_MONTH_CENTS, MAX_SERVER_MONTH_CENTS, roleName, tierRoles, type AssistantView, type Tier } from "@/lib/brandAssistant";
import { BudgetBar } from "./BudgetBar";
import { attempt, FormSection, reason, SaveBar } from "./form";
import { useUnsaved } from "./guard";

/** Whether the assistant is connected (set up on the server; read only), what every brand together may spend, and what each tier means. */
export function AssistantSettings() {
  const [info, setInfo] = useState<ApiInfo | null>(null);
  const [data, setData] = useState<AssistantView | null>(null);
  // the amount as typed; null while it is what was saved
  const [amount, setAmount] = useState<string | null>(null);
  const [own, setOwn] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    api.info().then(setInfo).catch((e) => setError(reason(e)));
    // a server without accounts has no administrator to set an amount
    api.assistant().then(setData).catch(() => undefined);
  }, []);
  useEffect(load, [load]);

  const cents = data ? (amount === null ? data.settings.monthCents : amountCents(amount)) : 0;
  const each = data ? (own === null ? data.settings.personCents : amountCents(own)) : 0;
  const dirty = !!data && (!Object.is(cents, data.settings.monthCents) || !Object.is(each, data.settings.personCents));
  useUnsaved(dirty);
  const problem = !dirty ? null
    : !Number.isInteger(cents) || cents < 0 || cents > MAX_SERVER_MONTH_CENTS ? `Monthly budget: up to ${MAX_SERVER_MONTH_CENTS / 100}, or empty for none.`
      : !Number.isInteger(each) || each < 0 || each > MAX_MONTH_CENTS ? `Each person: up to ${MAX_MONTH_CENTS / 100}, or empty for no limit.` : null;
  const change = async (work: () => Promise<AssistantView>, done: string, failed: string) => {
    setBusy(true);
    const why = await attempt(async () => { setData(await work()); setAmount(null); setOwn(null); }, done, failed);
    setError(why ?? null); setBusy(false);
  };
  const agent = info?.agent;

  return (
    <Pane footer={data ? (
      <SaveBar dirty={dirty} busy={busy} problem={problem ?? error}
        onSave={() => { if (!problem) void change(() => api.saveAssistant({ monthCents: cents, personCents: each }), "Assistant saved", "Assistant not saved"); }}
        onCancel={() => { setAmount(null); setOwn(null); setError(null); }}
        extra={data.saved && !dirty ? <Button type="button" size="sm" variant="outline" disabled={busy} onClick={() => void change(api.resetAssistant, "Defaults restored", "Not restored")}>Use defaults</Button> : undefined} />
    ) : undefined}>
      {error && !data && <p role="alert" className="text-sm text-destructive">{error}</p>}
      {!info && !error && <p className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /> Loading…</p>}
      {info && (
        <FormSection title="Connection" about="Set up on the server. Everyone who can write uses it, in their own brands.">
          <dl className="grid grid-cols-[8rem_1fr] items-center gap-y-3 text-sm">
            <dt className="text-muted-foreground">Status</dt>
            <dd><Badge variant={agent?.ready ? "brand" : "outline"}>{agent?.ready ? "Connected" : "Not set up"}</Badge></dd>
            <dt className="text-muted-foreground">Name</dt><dd>{agent?.name ?? "None"}</dd>
            <dt className="text-muted-foreground">Server</dt><dd>{info.name} {info.version}</dd>
          </dl>
        </FormSection>
      )}
      {data && (
        <>
          <FormSection title="Server budget" optional about="What every brand together may cost in a calendar month. Each brand's own is under Brand assistant.">
            <BudgetBar budget={data.budget} className="max-w-md" />
            <div className="space-y-1.5">
              <Label htmlFor="as-month">Monthly budget (USD)</Label>
              <Input id="as-month" inputMode="decimal" className="w-40" placeholder="None" value={amount ?? amountText(data.settings.monthCents)} onChange={(e) => { setError(null); setAmount(e.target.value); }} />
            </div>
          </FormSection>
          <FormSection title="Each person" about="What one person may cost in a calendar month, across their brands that have no budget of their own.">
            <div className="space-y-1.5">
              <Label htmlFor="as-person">Monthly limit (USD)</Label>
              <Input id="as-person" inputMode="decimal" className="w-40" placeholder="No limit" value={own ?? amountText(data.settings.personCents)} onChange={(e) => { setError(null); setOwn(e.target.value); }} />
            </div>
          </FormSection>
          <FormSection title="Tiers" about="Which model does what. A brand's tier is chosen under Brand assistant.">
            <TierTable tiers={data.tiers} />
          </FormSection>
        </>
      )}
    </Pane>
  );
}

function TierTable({ tiers }: { tiers: Tier[] }) {
  const roles = tierRoles(tiers);
  return (
    <Table aria-label="Tiers">
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          <TableHead>Tier</TableHead>
          {roles.map((r) => <TableHead key={r}>{roleName(r)}</TableHead>)}
          <TableHead>Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {tiers.map((t) => (
          <TableRow key={t.id}>
            <TableCell className="font-medium">{t.name}</TableCell>
            {roles.map((r) => <TableCell key={r} className="whitespace-nowrap text-[13px]">{t.models.find((m) => m.role === r)?.model ?? "–"}</TableCell>)}
            <TableCell><Badge variant={t.offered ? "brand" : "outline"} className="whitespace-nowrap">{t.offered ? "Available" : "Not set up"}</Badge></TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
