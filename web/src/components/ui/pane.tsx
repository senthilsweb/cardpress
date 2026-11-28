import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * One page inside a panel dialog (use it with `fill`): underlined tabs that stay on top, a body that scrolls, a footer
 * that stays. With `stretch` the body does not scroll: the page fills it and scrolls its own parts.
 */
export function Pane({ tabs, footer, children, className, stretch }: { tabs?: ReactNode; footer?: ReactNode; children: ReactNode; className?: string; stretch?: boolean }) {
  return (
    <div className="flex h-full min-h-0 flex-col">
      {tabs && <div className="shrink-0 border-b border-border px-6 pt-3 max-sm:px-4">{tabs}</div>}
      <div className={cn("min-h-0 flex-1 px-6 py-5 max-sm:px-4", stretch ? "flex flex-col overflow-y-auto" : "overflow-y-auto", className)}>
        {children}
      </div>
      {footer && <div className="shrink-0 border-t border-border px-6 py-3 max-sm:px-4">{footer}</div>}
    </div>
  );
}
