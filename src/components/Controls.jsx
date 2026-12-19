import { PALETTES } from '../lib/draw.js';

const FONTS = ['Bricolage Grotesque', 'Fraunces', 'Caveat', 'JetBrains Mono'];

function Range({ label, value, min, max, onChange }) {
  return (
    <div className="field">
      <div className="lab">
        <span>{label}</span>
        <output>{value}</output>
      </div>
      <input type="range" min={min} max={max} value={value} aria-label={label} onChange={(e) => onChange(+e.target.value)} />
    </div>
  );
}

function Select({ label, value, onChange, options }) {
  return (
    <div className="field">
      <label>{label}</label>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map(([v, t]) => (
          <option key={v} value={v}>
            {t}
          </option>
        ))}
      </select>
    </div>
  );
}

export default function Controls({ s, set, onShuffle, onCopy, onFile, message }) {
  return (
    <section className="rail" aria-label="Controls">
      <div className="field">
        <label htmlFor="text">Text</label>
        <textarea id="text" spellCheck={false} value={s.text} onChange={(e) => set({ text: e.target.value })} />
        <span className="note">Sample text. Replace it with yours or load a .txt file.</span>
      </div>
      <div className="btns">
        <label className="filebtn">
          Load .txt
          <input type="file" accept=".txt,.md,.csv,text/plain" onChange={onFile} />
        </label>
        <button type="button" onClick={() => set({ text: '' })}>
          Clear
        </button>
      </div>
      <Range label="Max words" value={s.max} min={10} max={200} onChange={(max) => set({ max })} />
      <Range label="Min word length" value={s.minLen} min={1} max={8} onChange={(minLen) => set({ minLen })} />
      <div className="two">
        <Select label="Font" value={s.font} onChange={(font) => set({ font })} options={FONTS.map((f) => [f, f])} />
        <Select label="Palette" value={s.palette} onChange={(palette) => set({ palette })} options={Object.keys(PALETTES).map((p) => [p, p])} />
        <Select label="Orientation" value={s.orient} onChange={(orient) => set({ orient })} options={[['mixed', 'Mixed'], ['h', 'Horizontal']]} />
        <Select label="Shape" value={s.shape} onChange={(shape) => set({ shape })} options={[['rect', 'Rectangle'], ['ellipse', 'Ellipse']]} />
      </div>
      <div className="field">
        <label htmlFor="exclude">Exclude words</label>
        <input id="exclude" type="text" placeholder="comma, separated, words" autoComplete="off" value={s.exclude} onChange={(e) => set({ exclude: e.target.value })} />
      </div>
      <label className="check">
        <input type="checkbox" checked={s.skipStop} onChange={(e) => set({ skipStop: e.target.checked })} /> Skip common English words
      </label>
      <label className="check">
        <input type="checkbox" checked={s.merge} onChange={(e) => set({ merge: e.target.checked })} /> Merge word forms (example, examples)
      </label>
      <label className="check">
        <input type="checkbox" checked={s.phrases} onChange={(e) => set({ phrases: e.target.checked })} /> Show repeated two-word phrases
      </label>
      <div className="btns">
        <button type="button" className="primary" onClick={onShuffle}>
          Shuffle layout
        </button>
        <button type="button" onClick={onCopy}>
          Copy image
        </button>
      </div>
      <span className="note" role="status">
        {message}
      </span>
    </section>
  );
}
