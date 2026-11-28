import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { CheckItem } from "@/lib/chat";
import { itemResult } from "@/lib/reply";
import { cn } from "@/lib/utils";

/** The grader's scorecard: each criterion, what it got and why. Must-pass criteria pass or fail; the others have points. */
export function Scorecard({ items, className }: { items: CheckItem[]; className?: string }) {
  return (
    <Table aria-label="Scorecard" className={cn("text-xs", className)}>
      <TableHeader>
        <TableRow className="hover:bg-transparent"><TableHead>Criterion</TableHead><TableHead className="w-16 text-right">Result</TableHead><TableHead>Why</TableHead></TableRow>
      </TableHeader>
      <TableBody>
        {items.map((i) => {
          const lost = i.must ? !i.passed : (i.got ?? 0) < (i.points ?? 0);
          return (
            <TableRow key={`${i.n} ${i.name}`}>
              <TableCell className="whitespace-nowrap align-top font-medium">{i.name}{i.must && <span className="ml-1 font-normal text-muted-foreground">(must)</span>}</TableCell>
              <TableCell className={cn("whitespace-nowrap text-right align-top tabular-nums", lost && (i.must ? "font-semibold text-destructive" : "text-amber-700 dark:text-amber-400"))}>{itemResult(i)}</TableCell>
              <TableCell className="align-top text-muted-foreground">{i.why}</TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}

/** A score as a small coloured label: green when the check passed. */
export function ScoreBadge({ score, passed }: { score?: number; passed?: boolean }) {
  if (passed === undefined) return <span className="text-muted-foreground">–</span>;
  return (
    <span className={cn("inline-block rounded-md px-1.5 py-0.5 text-xs font-semibold tabular-nums", passed ? "bg-accent text-brand" : "bg-amber-500/15 text-amber-700 dark:text-amber-400")}
      title={passed ? "The check passed" : "The check did not pass"}>
      {score === undefined ? (passed ? "Passed" : "Not passed") : `${score}%`}
    </span>
  );
}
