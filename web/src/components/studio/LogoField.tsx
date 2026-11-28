import { useRef, useState } from "react";
import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { usePictures } from "@/lib/assetRefs";
import { logoData, LOGO_TYPES } from "@/lib/logo";
import { Field } from "./fields";

/** A brand's logo picture, which it may do without. `value` is base64, or a library picture chosen earlier. */
export function LogoField({ value, onChange, brand = "" }: { value?: string; onChange: (v: string | undefined) => void; brand?: string }) {
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const pictures = usePictures(brand, [value]);
  const src = pictures.show(value);
  const take = async (file?: File) => {
    if (!file || busy) return;
    if (ref.current) ref.current.value = "";
    setBusy(true);
    try { onChange(await logoData(file)); }
    catch (e) { toast.error("Logo not added", { description: e instanceof Error ? e.message : undefined }); }
    setBusy(false);
  };
  return (
    <Field label="Logo image (optional)" hint="A PNG or SVG with a clear background works best.">
      <div role="group" aria-label="Logo image" className="flex items-center gap-3" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); void take(e.dataTransfer.files[0]); }}>
        <span className="checker grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-md border border-border">
          {value ? (src ? <img src={src} alt="The logo" className="max-h-full max-w-full object-contain" /> : <Loader2 aria-label="Loading the picture" className="h-4 w-4 animate-spin" />) : <ImagePlus aria-hidden className="h-5 w-5 text-muted-foreground" />}
        </span>
        <div className="flex flex-wrap gap-1.5">
          <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => ref.current?.click()}>{busy ? <Loader2 className="animate-spin" /> : <ImagePlus />} {value ? "Replace" : "Upload"}</Button>
          {value && <Button type="button" variant="ghost" size="sm" disabled={busy} onClick={() => onChange(undefined)}><Trash2 /> Remove</Button>}
        </div>
        <input ref={ref} type="file" accept={LOGO_TYPES} className="hidden" aria-label="Upload: Logo image" onChange={(e) => void take(e.target.files?.[0])} />
      </div>
    </Field>
  );
}

/** What choosing or removing a logo changes: with a logo it is the brand's mark; without one the diamond is. */
export const logoPatch = (logoImage: string | undefined, mark: string) =>
  ({ logoImage, mark: logoImage ? ("image" as const) : mark === "image" ? ("diamond" as const) : (mark as "diamond" | "initial" | "none") });
