import { useRef } from 'react';
import { PALETTES } from '../lib/draw.js';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Textarea } from '@/components/ui/textarea';

const FONTS = ['Playfair Display', 'Oswald', 'Caveat', 'Permanent Marker'];
const labelCls = 'text-xs font-semibold uppercase tracking-wider text-muted-foreground';

function Range({ label, value, min, max, onChange }) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex justify-between">
        <Label className={labelCls}>{label}</Label>
        <output className="text-xs tabular-nums">{value}</output>
      </div>
      <Slider aria-label={label} min={min} max={max} step={1} value={[value]} onValueChange={([v]) => onChange(v)} />
    </div>
  );
}

function Pick({ label, value, onChange, options }) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <Label className={labelCls}>{label}</Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger className="w-full" aria-label={label}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map(([v, t]) => (
            <SelectItem key={v} value={v}>
              {t}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

function Check({ id, checked, onChange, children }) {
  return (
    <div className="flex items-center gap-2">
      <Checkbox id={id} checked={checked} onCheckedChange={(v) => onChange(v === true)} />
      <Label htmlFor={id} className="text-sm font-normal">
        {children}
      </Label>
    </div>
  );
}

export default function Controls({ s, set, onShuffle, onCopy, onFile, message }) {
  const fileRef = useRef(null);
  return (
    <Card aria-label="Controls" className="py-4 md:h-full md:overflow-y-auto">
      <CardContent className="flex flex-col gap-4 px-4">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="text" className={labelCls}>Text</Label>
          <Textarea id="text" spellCheck={false} className="min-h-[115px] h-[115px]" value={s.text} onChange={(e) => set({ text: e.target.value })} />
          <span className="text-xs text-muted-foreground">Sample text. Replace it with yours or load a .txt file.</span>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" onClick={() => fileRef.current?.click()}>
            Load .txt
          </Button>
          <input ref={fileRef} type="file" className="hidden" accept=".txt,.md,.csv,text/plain" onChange={onFile} />
          <Button type="button" variant="outline" onClick={() => set({ text: '' })}>
            Clear
          </Button>
        </div>
        <Range label="Max words" value={s.max} min={10} max={200} onChange={(max) => set({ max })} />
        <Range label="Min word length" value={s.minLen} min={1} max={8} onChange={(minLen) => set({ minLen })} />
        <div className="grid grid-cols-2 gap-3">
          <Pick label="Font" value={s.font} onChange={(font) => set({ font })} options={FONTS.map((f) => [f, f])} />
          <Pick label="Palette" value={s.palette} onChange={(palette) => set({ palette })} options={Object.keys(PALETTES).map((p) => [p, p])} />
          <Pick label="Orientation" value={s.orient} onChange={(orient) => set({ orient })} options={[['mixed', 'Mixed'], ['h', 'Horizontal']]} />
          <Pick label="Shape" value={s.shape} onChange={(shape) => set({ shape })} options={[['rect', 'Rectangle'], ['ellipse', 'Ellipse']]} />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="exclude" className={labelCls}>Exclude words</Label>
          <Input id="exclude" placeholder="comma, separated, words" autoComplete="off" value={s.exclude} onChange={(e) => set({ exclude: e.target.value })} />
        </div>
        <Check id="skipStop" checked={s.skipStop} onChange={(skipStop) => set({ skipStop })}>Skip common English words</Check>
        <Check id="merge" checked={s.merge} onChange={(merge) => set({ merge })}>Merge word forms (example, examples)</Check>
        <Check id="phrases" checked={s.phrases} onChange={(phrases) => set({ phrases })}>Show repeated two-word phrases</Check>
        <div className="flex flex-wrap gap-2">
          <Button type="button" onClick={onShuffle}>Shuffle layout</Button>
          <Button type="button" variant="outline" onClick={onCopy}>Copy image</Button>
        </div>
        <span className="text-xs text-muted-foreground" role="status">{message}</span>
      </CardContent>
    </Card>
  );
}
