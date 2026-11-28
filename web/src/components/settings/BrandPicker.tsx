import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { Profile } from "@/lib/types";

/** The brand a page is about. Choosing here changes only the page, not which brand is open. */
export function BrandPicker({ brands, colors, value, openId, onChange }: {
  brands: Profile[];
  colors: Record<string, string>;
  value: string;
  /** The open brand, marked in the list. */
  openId: string;
  onChange: (id: string) => void;
}) {
  return (
    <Select value={value} onValueChange={(id) => { if (id !== value) onChange(id); }}>
      <SelectTrigger aria-label="Brand" className="w-60"><SelectValue /></SelectTrigger>
      <SelectContent align="end">
        {brands.map((p) => (
          <SelectItem key={p.id} value={p.id}>
            <span className="flex items-center gap-2">
              <span aria-hidden className="h-2.5 w-2.5 shrink-0 rounded-full border border-black/10" style={{ background: colors[p.id] ?? "#888" }} />
              <span className="truncate">{p.name}</span>
              {p.id === openId && <span className="text-xs text-muted-foreground">open</span>}
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
