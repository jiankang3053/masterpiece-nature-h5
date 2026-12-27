import { useEffect, useState } from 'react';
import { Eye, EyeOff, RotateCcw } from 'lucide-react';
import { MASTERPIECES, PAINTING_ORDER } from './data/masterpieces';
import type { PaintingId } from './data/masterpieces';
import { museumAudio } from './audio/museumAudio';
import type { HallId } from './audio/museumAudio';
import { CoverHall } from './components/CoverHall';
import { MasterpieceHall } from './components/MasterpieceHall';
import { MuseumTicket } from './components/MuseumTicket';

const STAMP_KEY = 'masterpiece_nature_stamps_v1';

function loadStamps(): PaintingId[] {
  try {
    const raw = localStorage.getItem(STAMP_KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr.filter((x) => PAINTING_ORDER.includes(x)) : [];
  } catch {
    return [];
  }
}

export function App() {
  const [hall, setHall] = useState<HallId>('cover');
  const [lastPainting, setLastPainting] = useState<PaintingId>('monet');
  const [muted, setMuted] = useState(false);
  const [stamps, setStamps] = useState<PaintingId[]>(loadStamps);
  const [hideDock, setHideDock] = useState(false);
  const [initialLoupeOn, setInitialLoupeOn] = useState(false);
  const [initialSubTab, setInitialSubTab] = useState<'explore' | 'theater'>('explore');

  // Support URL query presets (?hall=cover|monet|hokusai|vangogh|rousseau|song|ticket&loupe=1&tab=theater&stamps=all&clean=1)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const qHall = params.get('hall') as HallId | null;
    if (params.get('clean') === '1') setHideDock(true);
    if (params.get('loupe') === '1') setInitialLoupeOn(true);
    if (params.get('tab') === 'theater') setInitialSubTab('theater');
    if (params.get('stamps') === 'all') setStamps([...PAINTING_ORDER]);
    if (qHall && (qHall === 'cover' || qHall === 'ticket' || PAINTING_ORDER.includes(qHall as PaintingId))) {
      setHall(qHall);
      if (PAINTING_ORDER.includes(qHall as PaintingId)) {
        setLastPainting(qHall as PaintingId);
      }
    }
  }, []);

  // Persist collected exhibition stamps
  useEffect(() => {
    try {
      localStorage.setItem(STAMP_KEY, JSON.stringify(stamps));
    } catch {
      // Ignore storage limits
    }
  }, [stamps]);

  // Press 'H' to hide desktop curatorial dock for clean video capture
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.key === 'h' || e.key === 'H') && document.activeElement?.tagName !== 'INPUT') {
        setHideDock((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const switchHall = (next: HallId, loupePreset = false, tabPreset: 'explore' | 'theater' = 'explore') => {
    museumAudio.unlockAndStart(next);
    museumAudio.playPinSelect(1);
    setInitialLoupeOn(loupePreset);
    setInitialSubTab(tabPreset);
    setHall(next);
    if (PAINTING_ORDER.includes(next as PaintingId)) {
      setLastPainting(next as PaintingId);
    }
  };

  const handleToggleMute = () => {
    setMuted(museumAudio.toggleMute());
  };

  const handleCollectStamp = (pid: PaintingId) => {
    setStamps((prev) => (prev.includes(pid) ? prev : [...prev, pid]));
  };

  const handleReset = () => {
    localStorage.removeItem(STAMP_KEY);
    setStamps([]);
    switchHall('cover');
  };

  return (
    <div className="museum-stage">
      <main className="museum-viewport" aria-label="入画见万物 名画自然科普互动剧场">
        {hall === 'cover' && (
          <CoverHall
            muted={muted}
            stampCount={stamps.length}
            onToggleMute={handleToggleMute}
            onEnterHall={(pid) => switchHall(pid, pid === 'monet', 'explore')}
          />
        )}

        {PAINTING_ORDER.includes(hall as PaintingId) && (
          <MasterpieceHall
            paintingId={hall as PaintingId}
            muted={muted}
            collectedStamps={stamps}
            initialLoupeOn={initialLoupeOn}
            initialSubTab={initialSubTab}
            onToggleMute={handleToggleMute}
            onCollectStamp={handleCollectStamp}
            onSelectPainting={(pid) => switchHall(pid, false, 'explore')}
            onGoTicket={() => switchHall('ticket')}
          />
        )}

        {hall === 'ticket' && (
          <MuseumTicket
            collectedStamps={stamps}
            initialPainting={lastPainting}
            onBackHall={(pid) => switchHall(pid)}
          />
        )}
      </main>

      {/* DESKTOP-ONLY QUIET CURATORIAL NAVIGATION DOCK (Hidden on phones; press 'H' to hide for clean recording) */}
      {!hideDock ? (
        <aside className="desktop-curator-dock" aria-label="策展快捷切换栏">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: 12, fontWeight: 600, letterSpacing: 1.4, color: '#1E353A' }}>
              展厅快捷导览
            </span>
            <button
              onClick={() => setHideDock(true)}
              title="隐藏导览栏（按 H 键恢复，方便录屏）"
              style={{
                background: 'transparent',
                border: 'none',
                color: '#7A7060',
                cursor: 'pointer',
                padding: 2
              }}
            >
              <EyeOff size={14} />
            </button>
          </div>
          <div style={{ fontFamily: 'var(--font-sans)', fontSize: 10, color: '#847A6A', lineHeight: 1.45 }}>
            仅电脑端显示 · 手机扫码全屏直开（按 <b>H</b> 隐藏录屏）
          </div>

          <button className={`curator-dock-btn ${hall === 'cover' ? 'active' : ''}`} onClick={() => switchHall('cover')}>
            <span>序 · 展厅封面</span>
            <span style={{ fontSize: 10, opacity: 0.7 }}>COVER</span>
          </button>

          {PAINTING_ORDER.map((pid) => {
            const m = MASTERPIECES[pid];
            return (
              <button
                key={pid}
                className={`curator-dock-btn ${hall === pid ? 'active' : ''}`}
                onClick={() => switchHall(pid, pid === 'monet')}
              >
                <span>{m.roman} · {m.title.replace(/.*《|》.*/g, '')}</span>
                <span style={{ fontSize: 10, opacity: 0.7 }}>{stamps.includes(pid) ? '已集印' : m.year.slice(0, 4)}</span>
              </button>
            );
          })}

          <button className={`curator-dock-btn ${hall === 'ticket' ? 'active' : ''}`} onClick={() => switchHall('ticket')}>
            <span>终 · 观展纪念票根</span>
            <span style={{ fontSize: 10, opacity: 0.7 }}>{stamps.length}/5</span>
          </button>

          <div style={{ height: 1, background: 'rgba(26,33,38,0.1)', margin: '2px 0' }} />

          <button className="curator-dock-btn" onClick={() => setStamps([...PAINTING_ORDER])}>
            <span>一键集齐 5 枚印章</span>
            <span style={{ fontSize: 10, color: '#A63D33' }}>演示</span>
          </button>
          <button className="curator-dock-btn" onClick={handleReset}>
            <span>重置观展状态</span>
            <RotateCcw size={12} />
          </button>
        </aside>
      ) : (
        <button
          onClick={() => setHideDock(false)}
          style={{
            position: 'fixed',
            right: 16,
            bottom: 16,
            display: 'none',
            borderRadius: 999,
            border: '1px solid rgba(154,126,76,0.45)',
            background: '#FCF9F2',
            padding: '6px 10px',
            cursor: 'pointer'
          }}
        >
          <Eye size={13} />
        </button>
      )}
    </div>
  );
}

export default App;
