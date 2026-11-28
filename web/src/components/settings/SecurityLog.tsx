import { useCallback, useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { eventLabel, eventLine, type SecurityEvent } from "@/lib/security";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { reason } from "./form";

const when = (at: string) => new Date(at).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });

/** What happened around signing in and the accounts, newest first. `version` reads it again after a change. */
export function SecurityLog({ version }: { version: unknown }) {
  const [events, setEvents] = useState<SecurityEvent[] | null>(null);
  const [more, setMore] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const read = useCallback(async (before?: number) => {
    setBusy(true); setError(null);
    try {
      const page = await api.securityLog(before);
      setEvents((old) => (before ? [...(old ?? []), ...page.events] : page.events));
      setMore(page.more);
    } catch (e) { setError(reason(e)); }
    finally { setBusy(false); }
  }, []);
  useEffect(() => { void read(); }, [read, version]);

  return (
    <div className="space-y-3">
      {error && <p role="alert" className="text-xs text-destructive">{error}</p>}
      {!events ? <p className="text-sm text-muted-foreground">{error ? "" : "Loading…"}</p> : !events.length ? <p className="text-sm text-muted-foreground">Nothing yet.</p> : (
        <Table aria-label="Security events">
          <TableHeader>
            <TableRow className="hover:bg-transparent"><TableHead className="w-44 max-sm:hidden">When</TableHead><TableHead className="w-48 max-sm:w-28">Event</TableHead><TableHead>Details</TableHead></TableRow>
          </TableHeader>
          <TableBody>
            {events.map((e) => (
              <TableRow key={e.id}>
                <TableCell className="whitespace-nowrap align-top text-xs text-muted-foreground max-sm:hidden"><time dateTime={e.at}>{when(e.at)}</time></TableCell>
                <TableCell className="align-top text-[13px] font-medium">{eventLabel(e.event)}<span className="block text-[11px] font-normal text-muted-foreground sm:hidden">{when(e.at)}</span></TableCell>
                <TableCell className="break-words align-top text-xs text-muted-foreground">{eventLine(e)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
      {more && events && <Button type="button" size="sm" variant="outline" disabled={busy} onClick={() => void read(events[events.length - 1].id)}>{busy && <Loader2 className="animate-spin" />} Older</Button>}
    </div>
  );
}
