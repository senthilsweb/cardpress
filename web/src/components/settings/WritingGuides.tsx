import { useCallback, useEffect, useState } from "react";
import { CircleAlert, Columns2, Eye, History, PencilLine, RotateCcw, ShieldCheck } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Pane } from "@/components/ui/pane";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { api } from "@/lib/api";
import { GUIDE_LABELS, guideChanged, guideLength, guideProblem, startingText, tidyGuide, type Guide, type GuidesView, type GuideVersion } from "@/lib/guides";
import { formatInZone } from "@/lib/jobs";
import { cn } from "@/lib/utils";
import { attempt, reason, SaveBar } from "./form";
import { useUnsaved } from "./guard";
import { MarkdownPreview } from "./MarkdownPreview";

type View = "edit" | "split" | "preview";

/**
 * A brand's writing guides, one for each kind: Markdown that starts from the default text, edited beside its preview or
 * alone, with its history.
 */
export function WritingGuides({ profileId }: { profileId: string }) {
  const [data, setData] = useState<GuidesView | null>(null);
  const [kind, setKind] = useState<Guide["kind"]>("post");
  const [view, setView] = useState<View>("edit");
  // what is typed and not yet saved, by kind, so that looking at another loses nothing
  const [edits, setEdits] = useState<Partial<Record<Guide["kind"], string>>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<GuideVersion[] | null>(null);
  const [seen, setSeen] = useState<number | null>(null);
  const [rules, setRules] = useState(false);

  const load = useCallback(() => api.guides(profileId).then(setData).catch((e) => setError(reason(e))), [profileId]);
  useEffect(() => { void load(); }, [load]);
  const changed = (g: Guide) => guideChanged(g, edits[g.kind]);
  useUnsaved(!!data?.guides.some(changed));

  const guide = data?.guides.find((g) => g.kind === kind);
  if (!data || !guide) {
    return <Pane>{error ? <Alert variant="destructive"><CircleAlert aria-hidden /><AlertDescription>{error}</AlertDescription></Alert> : <p className="text-sm text-muted-foreground">Loading…</p>}</Pane>;
  }
  const text = edits[kind] ?? startingText(guide);
  const dirty = changed(guide);
  const problem = dirty ? guideProblem(text, data.maxChars) : null;
  const type = (v: string | undefined) => { setError(null); setEdits((e) => ({ ...e, [kind]: v })); };
  const change = async (work: () => Promise<GuidesView>, done: string, failed: string) => {
    setBusy(true);
    const why = await attempt(async () => { setData(await work()); setEdits((e) => ({ ...e, [kind]: undefined })); }, done, failed);
    setError(why ?? null); setBusy(false);
  };
  const openHistory = () => api.guideVersions(profileId, kind).then((v) => { setHistory(v); setSeen(v[0]?.version ?? null); }).catch((e) => setError(reason(e)));
  const shown = history?.find((v) => v.version === seen);
  const count = guideLength(text);

  return (
    <Pane stretch
      tabs={
        <Tabs value={kind} onValueChange={(v) => { setError(null); setKind(v as Guide["kind"]); }}>
          <TabsList variant="line" aria-label="Kind of writing">
            {data.guides.map((g) => (
              <TabsTrigger variant="line" key={g.kind} value={g.kind}>
                {GUIDE_LABELS[g.kind]}{changed(g) && <span className="h-1.5 w-1.5 rounded-full bg-brand" aria-label="unsaved changes" />}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      }
      footer={
        <SaveBar dirty={dirty} busy={busy} problem={problem ?? error}
          onSave={() => { if (!problem) void change(() => api.saveGuide(profileId, kind, text), "Guide saved", "Guide not saved"); }}
          onCancel={() => type(undefined)}
          extra={guide.body && !dirty ? <Button type="button" size="sm" variant="outline" disabled={busy} onClick={() => void change(() => api.saveGuide(profileId, kind, ""), "The default guide is used again", "Not changed")}><RotateCcw /> Use default</Button> : undefined} />
      }
    >
      {!data.followed && <Alert className="mb-3 shrink-0"><CircleAlert aria-hidden /><AlertDescription>The writers use saved guides once the agents are updated.</AlertDescription></Alert>}
      <div className="mb-3 flex shrink-0 flex-wrap items-center gap-2">
        <Badge variant={guide.body ? "brand" : "outline"}>{guide.body ? "Your guide" : "Default"}</Badge>
        <span className="text-xs text-muted-foreground">
          {guide.body && guide.updatedAt ? `Saved ${formatInZone(guide.updatedAt)}${guide.updatedBy ? ` by ${guide.updatedBy}` : ""}` : "Change the text and save to make it this brand's own."}
        </span>
        <span className="mr-auto" />
        <ToggleGroup type="single" aria-label="View" className="rounded-md border border-border bg-card p-0.5" value={view} onValueChange={(v) => { if (v) setView(v as View); }}>
          <ToggleGroupItem value="edit" className="h-7"><PencilLine aria-hidden /> Edit</ToggleGroupItem>
          <ToggleGroupItem value="split" className="h-7"><Columns2 aria-hidden /> Split</ToggleGroupItem>
          <ToggleGroupItem value="preview" className="h-7"><Eye aria-hidden /> Preview</ToggleGroupItem>
        </ToggleGroup>
        {guide.fixed && <Button type="button" size="sm" variant="outline" onClick={() => setRules(true)}><ShieldCheck /> Fixed rules</Button>}
        <Button type="button" size="sm" variant="outline" disabled={!guide.version} onClick={() => void openHistory()}><History /> History</Button>
      </div>
      {!!guide.limits?.length && (
        <p aria-label="Limits" className="mb-3 shrink-0 rounded-md border border-border bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
          <span className="font-medium text-foreground">These always apply: </span>{guide.limits.join(" · ")}.
        </p>
      )}
      <div className={cn("grid min-h-72 flex-1 auto-rows-fr gap-3", view === "split" && "lg:grid-cols-2")}>
        {view !== "preview" && (
          <Textarea aria-label="Your guide (Markdown)" className="h-full min-h-0 resize-none p-4 font-mono text-[13px] leading-relaxed" spellCheck value={text} onChange={(e) => type(e.target.value)}
            placeholder={"## Audience\n…\n\n## Voice\n…"} />
        )}
        {view !== "edit" && (
          <div role="region" aria-label="Preview" tabIndex={0} className="min-h-0 overflow-y-auto rounded-md border border-border bg-card px-5 py-4">
            {tidyGuide(text) ? <MarkdownPreview text={text} className="max-w-3xl" /> : <p className="text-sm text-muted-foreground">Empty: the default guide is used.</p>}
          </div>
        )}
      </div>
      <div className="mt-2 flex shrink-0 flex-wrap justify-between gap-2 text-xs text-muted-foreground">
        <span>Markdown.{data.checked ? " A saved guide is checked: it may only say how to write." : ""}</span>
        <span className={cn(count > data.maxChars && "text-destructive")}>{count} / {data.maxChars}</span>
      </div>

      <Dialog open={rules} onOpenChange={setRules}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Fixed rules: {GUIDE_LABELS[kind]}</DialogTitle>
            <DialogDescription>These always apply, whatever a guide says.</DialogDescription>
          </DialogHeader>
          <div className="max-h-[60dvh] overflow-y-auto px-5 py-4"><MarkdownPreview text={guide.fixed ?? ""} /></div>
          <DialogFooter><Button type="button" size="sm" variant="cancel" onClick={() => setRules(false)}>Close</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!history} onOpenChange={(open) => { if (!open) setHistory(null); }}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>History: {GUIDE_LABELS[kind]}</DialogTitle>
            <DialogDescription>Restoring makes a version the newest one.</DialogDescription>
          </DialogHeader>
          <div className="grid min-h-0 gap-3 overflow-y-auto px-5 py-4 sm:grid-cols-[13rem_1fr]">
            <ul className="max-h-[50dvh] space-y-1 overflow-y-auto">
              {history?.map((v) => (
                <li key={v.version}>
                  <Button type="button" variant={v.version === seen ? "secondary" : "ghost"} className="h-auto w-full flex-col items-start gap-0 py-1.5" aria-pressed={v.version === seen} onClick={() => setSeen(v.version)}>
                    <span className="text-sm">Version {v.version}{v.body ? "" : " · default"}</span>
                    <span className="text-xs font-normal text-muted-foreground">{formatInZone(v.createdAt)}</span>
                  </Button>
                </li>
              ))}
            </ul>
            <div className="max-h-[50dvh] overflow-y-auto rounded-md border border-border px-4 py-3">
              {shown?.body ? <MarkdownPreview text={shown.body} /> : <p className="text-sm text-muted-foreground">The default guide.</p>}
            </div>
          </div>
          <DialogFooter>
            <Button type="button" size="sm" variant="cancel" onClick={() => setHistory(null)}>Close</Button>
            <Button type="button" size="sm" variant="brand" disabled={busy || !shown || shown.version === guide.version}
              onClick={() => { const v = shown!.version; setHistory(null); void change(() => api.restoreGuide(profileId, kind, v), `Version ${v} restored`, "Not restored"); }}>Restore</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Pane>
  );
}
