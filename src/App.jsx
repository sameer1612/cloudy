import { useEffect, useMemo, useRef, useState } from 'react';
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@/components/ui/resizable';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import Cloud from './components/Cloud.jsx';
import Controls from './components/Controls.jsx';
import { tokenize } from './lib/tokenize.js';
import { SAMPLE_TEXT } from './sample.js';

function GithubMark() {
  return (
    <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.6 7.6 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
    </svg>
  );
}

const INITIAL = {
  text: SAMPLE_TEXT,
  max: 50,
  minLen: 3,
  font: 'Playfair Display',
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
  const [wide, setWide] = useState(() => window.matchMedia('(min-width: 768px)').matches);
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const on = () => setWide(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);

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

  const controls = (
    <Controls s={s} set={set} onShuffle={() => setSeed((n) => (n * 31 + 17) % 100000)} onCopy={onCopy} onFile={onFile} message={message} />
  );
  const stage = (
        <Card aria-label="Word cloud" className="h-[calc(100vh-2rem)] md:h-full min-w-0 gap-2.5 p-3">
          <div className="flex min-h-0 flex-1 items-center justify-center">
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
          </div>
          <div className="flex min-h-5 flex-wrap justify-between gap-3 text-[13px] tabular-nums text-muted-foreground">
            <span className="[&_strong]:text-foreground">{hoverText}</span>
            <span>
              {shown} of {tk.unique} words and phrases shown · {tk.total} words total
            </span>
          </div>
          <div className="flex items-center justify-between gap-3 text-[13px] text-muted-foreground">
            <span>Paste text, tune the look, copy the image.</span>
            <Button asChild variant="outline" size="sm">
              <a href="https://github.com/sameer1612/cloudy" target="_blank" rel="noopener noreferrer">
                <GithubMark /> GitHub
              </a>
            </Button>
          </div>
        </Card>
  );

  return (
    <div className="w-full p-4 md:h-screen">
      {wide ? (
        <ResizablePanelGroup orientation="horizontal">
          <ResizablePanel defaultSize="35%" minSize="20%" maxSize="60%" className="min-h-0">
            {controls}
          </ResizablePanel>
          <ResizableHandle className="mx-0.5 w-2 bg-transparent before:absolute before:left-1/2 before:top-1/2 before:h-8 before:w-0.5 before:-translate-x-1/2 before:-translate-y-1/2 before:rounded-full before:bg-border before:transition-colors hover:before:bg-primary data-[separator=active]:before:bg-primary" />
          <ResizablePanel minSize="40%" className="min-h-0">{stage}</ResizablePanel>
        </ResizablePanelGroup>
      ) : (
        <div className="flex flex-col gap-4">
          {controls}
          {stage}
        </div>
      )}
    </div>
  );
}
