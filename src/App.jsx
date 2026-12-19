import { useMemo, useRef, useState } from 'react';
import Cloud from './components/Cloud.jsx';
import Controls from './components/Controls.jsx';
import { tokenize } from './lib/tokenize.js';
import { SAMPLE_TEXT } from './sample.js';

const INITIAL = {
  text: SAMPLE_TEXT,
  max: 70,
  minLen: 3,
  font: 'Bricolage Grotesque',
  palette: 'Lagoon',
  orient: 'mixed',
  shape: 'rect',
  exclude: '',
  skipStop: true,
  merge: true,
  phrases: true,
};

export default function App() {
  const [s, setS] = useState(INITIAL);
  const [seed, setSeed] = useState(7);
  const [shown, setShown] = useState(0);
  const [hover, setHover] = useState(null);
  const [message, setMessage] = useState('');
  const canvasRef = useRef(null);

  const set = (patch) => setS((prev) => ({ ...prev, ...patch }));

  const tk = useMemo(
    () => tokenize(s.text, { minLen: s.minLen, skipStop: s.skipStop, exclude: s.exclude, merge: s.merge, phrases: s.phrases }),
    [s.text, s.minLen, s.skipStop, s.exclude, s.merge, s.phrases]
  );
  const words = useMemo(() => tk.words.slice(0, s.max), [tk, s.max]);

  const onFile = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = () => set({ text: String(r.result).slice(0, 500000) });
    r.readAsText(f);
    e.target.value = '';
  };

  const onCopy = () => {
    canvasRef.current?.toBlob(async (blob) => {
      try {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
        setMessage('Image copied.');
      } catch {
        setMessage('Copy was blocked. Right-click the image and choose Copy or Save image.');
      }
    }, 'image/png');
  };

  const hoverText = hover ? (
    <>
      <strong>{hover.text}</strong> · {hover.phrase ? 'phrase, ' : ''}appears {hover.count} {hover.count === 1 ? 'time' : 'times'}
      {hover.forms ? ` · includes ${hover.forms.join(', ')}` : ''}
    </>
  ) : shown === 0 ? (
    'No words to show. Add text or lower the minimum length.'
  ) : (
    'Hover a word to see its count.'
  );

  return (
    <div className="app">
      <div className="top">
        <h1>Word cloud generator</h1>
        <p>Paste text, tune the look, copy the image.</p>
      </div>
      <div className="grid">
        <Controls s={s} set={set} onShuffle={() => setSeed((n) => (n * 31 + 17) % 100000)} onCopy={onCopy} onFile={onFile} message={message} />
        <section className="stage" aria-label="Word cloud">
          <Cloud
            ref={canvasRef}
            words={words}
            font={s.font}
            orient={s.orient}
            shape={s.shape}
            seed={seed}
            palette={s.palette}
            onPlaced={setShown}
            onHover={setHover}
          />
          <div className="status">
            <span>{hoverText}</span>
            <span>
              {shown} of {tk.unique} words and phrases shown · {tk.total} words total
            </span>
          </div>
        </section>
      </div>
    </div>
  );
}
