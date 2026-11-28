import { useId, type ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

/*
 * What every settings form is made of, so that they look and answer alike: sections, one bar with Cancel and Save, and
 * a message saying whether it worked.
 */

/**
 * A group of fields: its name and a line about it on the left, the fields on the right; one above the other where there
 * is no room. `optional` says it may be left empty. Sections are ruled off from each other.
 */
export function FormSection({ title, optional, about, children }: { title: string; optional?: boolean; about?: ReactNode; children: ReactNode }) {
  const id = useId();
  return (
    <section role="group" aria-labelledby={id} className="@container border-b border-border py-6 first:pt-0 last:border-b-0 last:pb-0">
      <div className="grid gap-x-8 gap-y-4 @2xl:grid-cols-[15rem_minmax(0,1fr)]">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h4 id={id} className="text-sm font-semibold">{title}</h4>
            {optional && <Badge variant="outline">Optional</Badge>}
          </div>
          {about && <p className="text-[13px] leading-snug text-muted-foreground">{about}</p>}
        </div>
        <div className="min-w-0 space-y-4">{children}</div>
      </div>
    </section>
  );
}

/** The foot of a form: what is wrong or unsaved, Cancel (which puts back what was saved) and Save. */
export function SaveBar({ dirty, busy, problem, label = "Save", onSave, onCancel, extra }: {
  dirty: boolean;
  busy?: boolean;
  /** Why it cannot be saved, or why saving failed. */
  problem?: string | null;
  label?: string;
  onSave: () => void;
  onCancel: () => void;
  /** Another action of the page, beside the two. */
  extra?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center justify-end gap-2">
      {problem
        ? <p role="alert" className="mr-auto min-w-0 text-xs text-destructive">{problem}</p>
        : <span className="mr-auto text-xs text-muted-foreground" aria-live="polite">{dirty ? "Unsaved changes" : ""}</span>}
      {extra}
      <Button type="button" size="sm" variant="cancel" disabled={!dirty || busy} onClick={onCancel}>Cancel</Button>
      <Button type="button" size="sm" variant="brand" disabled={!dirty || busy} onClick={onSave}>{busy && <Loader2 className="animate-spin" />} {label}</Button>
    </div>
  );
}

export const reason = (e: unknown) => (e instanceof Error ? e.message : "Something went wrong");

/** Do something and say whether it worked. Resolves to why it did not, or undefined when it did. */
export async function attempt(work: () => Promise<unknown>, done: string, failed: string): Promise<string | undefined> {
  try {
    await work();
    toast.success(done);
    return undefined;
  } catch (e) {
    toast.error(failed, { description: reason(e) });
    return reason(e);
  }
}
