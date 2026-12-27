import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Maximize2,
  Minimize2,
  Search,
  Sparkles,
  Stamp,
  Volume2,
  VolumeX
} from 'lucide-react';
import { MASTERPIECES, PAINTING_ORDER } from '../data/masterpieces';
import type { PaintingId } from '../data/masterpieces';
import { museumAudio } from '../audio/museumAudio';

interface MasterpieceHallProps {
  paintingId: PaintingId;
  muted: boolean;
  collectedStamps: PaintingId[];
  initialLoupeOn?: boolean;
  initialSubTab?: 'explore' | 'theater';
  onToggleMute: () => void;
  onCollectStamp: (id: PaintingId) => void;
  onSelectPainting: (id: PaintingId) => void;
  onGoTicket: () => void;
}

export const MasterpieceHall: React.FC<MasterpieceHallProps> = ({
  paintingId,
  muted,
  collectedStamps,
  initialLoupeOn = false,
  initialSubTab = 'explore',
  onToggleMute,
  onCollectStamp,
  onSelectPainting,
  onGoTicket
}) => {
  const spec = MASTERPIECES[paintingId];
  const hallIdx = PAINTING_ORDER.indexOf(paintingId) + 1;

  const [activeHotspotIdx, setActiveHotspotIdx] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [loupeOn, setLoupeOn] = useState(initialLoupeOn);
  const [loupePos, setLoupePos] = useState({ x: 56, y: 62 }); // percentage on stage
  const [pureArtMode, setPureArtMode] = useState(false);
  const [deckTab, setDeckTab] = useState<'explore' | 'theater'>(initialSubTab);

  // Per-painting signature instrument states!
  const [monetLight, setMonetLight] = useState(52); // 0=Dawn, 50=Noon, 100=Dusk
  const [hokusaiSplit, setHokusaiSplit] = useState(54); // 0..100 curtain split %
  const [vangoghSwatchIdx, setVangoghSwatchIdx] = useState(0);
  const [rousseauLayerIdx, setRousseauLayerIdx] = useState(1);
  const [lotusRestore, setLotusRestore] = useState(60); // 0=aged scroll, 100=vivid mineral pigment

  // Micro-theater ecological choice state
  const [chosenOptId, setChosenOptId] = useState<string | null>(null);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const draggingLoupeRef = useRef(false);
  const draggingSplitRef = useRef(false);

  // Reset per-hall interactive defaults cleanly when switching masterpieces
  useEffect(() => {
    setActiveHotspotIdx(0);
    setZoomed(false);
    setPureArtMode(false);
    setDeckTab(initialSubTab);
    setChosenOptId(collectedStamps.includes(paintingId) ? spec.theater.options[0].id : null);
    setLoupeOn(initialLoupeOn);
    const hs0 = spec.hotspots[0];
    setLoupePos({ x: hs0.x, y: hs0.y });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paintingId]);

  useEffect(() => {
    setLoupeOn(initialLoupeOn);
  }, [initialLoupeOn]);

  useEffect(() => {
    setDeckTab(initialSubTab);
  }, [initialSubTab]);

  const activeHotspot = spec.hotspots[activeHotspotIdx] || spec.hotspots[0];
  const isStamped = collectedStamps.includes(paintingId);

  // Compute dynamic CSS artistic filter & directional sunlight overlay for each painting's signature instrument
  const getPaintingVisualEffects = () => {
    if (paintingId === 'monet') {
      // 0 = cool blue-violet dawn, 50 = luminous neutral noon, 100 = warm rose-gold dusk
      const norm = (monetLight - 50) / 50; // -1 .. +1
      const bright = 1 - Math.abs(norm) * 0.14;
      const sat = 1.02 + (norm > 0 ? norm * 0.16 : 0);
      const hue = norm < 0 ? norm * 14 : norm * 8;
      const tint =
        norm < 0
          ? `rgba(42, 68, 128, ${Math.abs(norm) * 0.34})`
          : `rgba(224, 134, 86, ${norm * 0.28})`;
      return {
        filter: `brightness(${bright.toFixed(2)}) saturate(${sat.toFixed(2)}) hue-rotate(${hue.toFixed(1)}deg)`,
        tint
      };
    }
    if (paintingId === 'song') {
      // 0 = 300-year antique aged scroll, 100 = vibrant restored mineral pigment
      const u = lotusRestore / 100;
      const sep = (1 - u) * 0.26;
      const sat = 0.85 + u * 0.42;
      const con = 0.96 + u * 0.14;
      return {
        filter: `sepia(${sep.toFixed(2)}) saturate(${sat.toFixed(2)}) contrast(${con.toFixed(2)})`,
        tint: 'transparent'
      };
    }
    return { filter: 'none', tint: 'transparent' };
  };

  const { filter: artFilter, tint: artTint } = getPaintingVisualEffects();

  const updateStagePointer = (clientX: number, clientY: number) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = Math.max(8, Math.min(92, ((clientX - rect.left) / rect.width) * 100));
    const py = Math.max(12, Math.min(86, ((clientY - rect.top) / rect.height) * 100));

    if (draggingSplitRef.current && paintingId === 'hokusai') {
      setHokusaiSplit(Math.max(10, Math.min(90, ((clientX - rect.left) / rect.width) * 100)));
      return;
    }
    if (loupeOn && draggingLoupeRef.current) {
      setLoupePos({ x: px, y: py });
    }
  };

  const handleSelectHotspot = (idx: number) => {
    museumAudio.unlockAndStart(spec.hallId);
    museumAudio.playPinSelect(idx);
    const hs = spec.hotspots[idx];
    if (idx === activeHotspotIdx && zoomed) {
      setZoomed(false);
    } else {
      setActiveHotspotIdx(idx);
      setLoupePos({ x: hs.x, y: hs.y });
      setDeckTab('explore');
    }
  };

  const handleTheaterOption = (optId: string) => {
    museumAudio.unlockAndStart(spec.hallId);
    setChosenOptId(optId);
    if (!isStamped) {
      museumAudio.playStampSeal();
      onCollectStamp(paintingId);
    } else {
      museumAudio.playPinSelect(2);
    }
  };

  // Monet time-of-day label
  const monetTimeLabel =
    monetLight < 32
      ? '晨曦 06:00 · 花瓣微绽'
      : monetLight > 68
        ? '暮色 18:30 · 渐次收拢'
        : '正午 12:30 · 花瓣全开';

  const activeLayer = spec.rainforestLayers ? spec.rainforestLayers[rousseauLayerIdx] : null;
  const activeSwatch = spec.swatches[vangoghSwatchIdx] || spec.swatches[0];
  const chosenOption = spec.theater.options.find((o) => o.id === chosenOptId) || null;

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden'
      }}
    >
      {/* UPPER PAINTING EXHIBITION STAGE */}
      <section
        ref={stageRef}
        onPointerDown={(e) => {
          museumAudio.unlockAndStart(spec.hallId);
          if (loupeOn) {
            draggingLoupeRef.current = true;
            updateStagePointer(e.clientX, e.clientY);
          }
        }}
        onPointerMove={(e) => {
          if (draggingLoupeRef.current || draggingSplitRef.current) {
            updateStagePointer(e.clientX, e.clientY);
          }
        }}
        onPointerUp={() => {
          draggingLoupeRef.current = false;
          draggingSplitRef.current = false;
        }}
        onPointerLeave={() => {
          draggingLoupeRef.current = false;
          draggingSplitRef.current = false;
        }}
        style={{
          position: 'relative',
          width: '100%',
          height: pureArtMode ? '100%' : 422,
          flexShrink: 0,
          overflow: 'hidden',
          touchAction: loupeOn || paintingId === 'hokusai' ? 'none' : 'manipulation',
          transition: 'height 0.45s cubic-bezier(0.22, 1, 0.36, 1)',
          background: '#161C20'
        }}
      >
        {/* Real Museum Masterpiece Layer with Smooth Camera Zoom-Pan */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: `url(${spec.image})`,
            backgroundSize: 'cover',
            backgroundPosition: spec.bgPos,
            filter: artFilter,
            transformOrigin: `${activeHotspot.zoomX}% ${activeHotspot.zoomY}%`,
            transform: zoomed ? 'scale(1.68)' : 'scale(1)',
            transition: 'transform 0.72s cubic-bezier(0.22, 1, 0.36, 1), filter 0.35s ease'
          }}
        />

        {/* Directional Daylight / Atmospheric Color Grade Tint (Monet Dawn/Dusk) */}
        {artTint !== 'transparent' && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: artTint,
              mixBlendMode: 'soft-light',
              pointerEvents: 'none',
              transition: 'background 0.35s ease'
            }}
          />
        )}

        {/* SIGNATURE INSTRUMENT OVERLAY #2: HOKUSAI SPLIT CURTAIN (Golden Spiral & Ocean Wave Mechanics) */}
        {paintingId === 'hokusai' && !zoomed && (
          <>
            <div
              style={{
                position: 'absolute',
                inset: 0,
                clipPath: `inset(0 0 0 ${hokusaiSplit}%)`,
                background: 'rgba(13, 28, 46, 0.46)',
                pointerEvents: 'none',
                zIndex: 4
              }}
            >
              <svg
                viewBox="0 0 390 446"
                preserveAspectRatio="none"
                style={{ width: '100%', height: '100%', display: 'block' }}
              >
                {/* Delicate curatorial drafting grid */}
                <line x1="0" y1="150" x2="390" y2="150" stroke="rgba(245,235,212,0.22)" strokeWidth="0.7" strokeDasharray="3 4" />
                <line x1="0" y1="290" x2="390" y2="290" stroke="rgba(245,235,212,0.22)" strokeWidth="0.7" strokeDasharray="3 4" />
                <line x1="242" y1="0" x2="242" y2="446" stroke="rgba(245,235,212,0.22)" strokeWidth="0.7" strokeDasharray="3 4" />

                {/* Golden Logarithmic Spiral fitting Great Wave crest & Mt Fuji */}
                <path
                  d="M 38 355 C 24 140, 170 42, 268 106 C 325 144, 326 226, 266 254 C 228 272, 195 244, 212 212"
                  fill="none"
                  stroke="#EBD39B"
                  strokeWidth="1.6"
                  strokeDasharray="5 3"
                />
                {/* Wave mechanics force vector arrows */}
                <path
                  d="M 218 118 Q 258 108 292 132"
                  fill="none"
                  stroke="#90E0FF"
                  strokeWidth="1.8"
                />
                <polygon points="295,134 286,125 284,135" fill="#90E0FF" />
                <text x="218" y="106" fill="#FAF4E6" style={{ fontSize: 10, fontFamily: 'sans-serif', letterSpacing: 1 }}>
                  浪顶高速前冲（卷破波）
                </text>

                <path
                  d="M 318 308 L 246 308"
                  fill="none"
                  stroke="#EBD39B"
                  strokeWidth="1.5"
                />
                <polygon points="242,308 251,303 251,313" fill="#EBD39B" />
                <text x="220" y="326" fill="#EBD39B" style={{ fontSize: 9.5, fontFamily: 'sans-serif', letterSpacing: 0.8 }}>
                  浅海海底摩擦减速 → 波高骤增
                </text>

                {/* Mt Fuji elevation crosshair */}
                <circle cx="246" cy="274" r="24" fill="none" stroke="rgba(235,211,155,0.8)" strokeWidth="1" />
                <text x="276" y="278" fill="#FAF4E6" style={{ fontSize: 9.5, fontFamily: 'monospace' }}>
                  3776m FUJI
                </text>
              </svg>
            </div>

            {/* Draggable Antique Brass Curtain Divider Handle */}
            <div
              onPointerDown={(e) => {
                e.stopPropagation();
                draggingSplitRef.current = true;
              }}
              style={{
                position: 'absolute',
                top: 0,
                bottom: 58,
                left: `${hokusaiSplit}%`,
                width: 24,
                transform: 'translateX(-50%)',
                zIndex: 13,
                cursor: 'ew-resize',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <div style={{ width: 1.5, flex: 1, background: 'rgba(248, 240, 220, 0.88)' }} />
              <div
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: '50%',
                  background: '#FAF4E6',
                  border: '1.5px solid #1E353A',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.35)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 11,
                  color: '#1E353A',
                  fontWeight: 700
                }}
              >
                ↔
              </div>
              <div style={{ width: 1.5, flex: 1, background: 'rgba(248, 240, 220, 0.88)' }} />
            </div>
          </>
        )}

        {/* SIGNATURE INSTRUMENT OVERLAY #4: ROUSSEAU VERTICAL RAINFOREST LAYER SPOTLIGHT */}
        {paintingId === 'rousseau' && activeLayer && !zoomed && (
          <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 4 }}>
            {/* Soft top dim above band */}
            <div
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                top: 0,
                height: `${activeLayer.bandTop}%`,
                background: 'rgba(10, 18, 14, 0.54)',
                transition: 'all 0.4s ease'
              }}
            />
            {/* Soft bottom dim below band */}
            <div
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                top: `${activeLayer.bandBottom}%`,
                bottom: 0,
                background: 'rgba(10, 18, 14, 0.54)',
                transition: 'all 0.4s ease'
              }}
            />
            {/* Highlighted horizontal canopy slice border & altitude badge */}
            <div
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                top: `${activeLayer.bandTop}%`,
                height: `${activeLayer.bandBottom - activeLayer.bandTop}%`,
                borderTop: '1px solid rgba(236, 218, 168, 0.78)',
                borderBottom: '1px solid rgba(236, 218, 168, 0.78)',
                transition: 'all 0.4s ease'
              }}
            >
              <span
                style={{
                  position: 'absolute',
                  right: 12,
                  top: 6,
                  padding: '2px 8px',
                  borderRadius: 999,
                  background: 'rgba(20, 38, 28, 0.78)',
                  border: '1px solid rgba(236, 218, 168, 0.65)',
                  color: '#F5EFE0',
                  fontFamily: 'var(--font-mono)',
                  fontSize: 9.5
                }}
              >
                {activeLayer.name} · {activeLayer.altitude}
              </span>
            </div>
          </div>
        )}

        {/* Soft Top-Edge Darkening & Bottom Paper Transition Veil */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            zIndex: 5,
            background: pureArtMode
              ? 'linear-gradient(180deg, rgba(16,24,30,0.45) 0%, transparent 18%, transparent 84%, rgba(16,24,30,0.55) 100%)'
              : 'linear-gradient(180deg, rgba(16,26,34,0.48) 0%, transparent 20%, transparent 72%, rgba(244,239,230,0.98) 100%)'
          }}
        />

        {/* Top Minimal Stage Controls */}
        <div
          style={{
            position: 'relative',
            zIndex: 15,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '14px 14px 0'
          }}
        >
          <span className="museum-pill-hud" style={{ cursor: 'default' }}>
            第{spec.roman}幕 · 0{hallIdx} / 05
          </span>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <button
              className={`museum-pill-hud ${loupeOn ? 'active' : ''}`}
              onClick={(e) => {
                e.stopPropagation();
                museumAudio.playPinSelect(1);
                setZoomed(false);
                setLoupeOn((v) => !v);
              }}
            >
              <Search size={11} />
              <span>笔触显微</span>
            </button>
            <button
              className="museum-pill-hud"
              onClick={(e) => {
                e.stopPropagation();
                setPureArtMode((v) => !v);
              }}
              title={pureArtMode ? '退出全屏净画' : '全屏净画赏析'}
            >
              {pureArtMode ? <Minimize2 size={11} /> : <Maximize2 size={11} />}
            </button>
            <button
              className="museum-pill-hud"
              onClick={(e) => {
                e.stopPropagation();
                onToggleMute();
              }}
              aria-label="切换声音"
            >
              {muted ? <VolumeX size={11} /> : <Volume2 size={11} />}
            </button>
          </div>
        </div>

        {/* REAL DRAGGABLE 2.4x OPTICAL BRUSHSTROKE MAGNIFIER LOUPE */}
        {loupeOn && !zoomed && (
          <div
            style={{
              position: 'absolute',
              zIndex: 12,
              left: `${Math.max(22, Math.min(78, loupePos.x - 18))}%`,
              top: `${Math.max(24, Math.min(58, loupePos.y - 18))}%`,
              transform: 'translate(-50%, -50%)',
              width: 128,
              height: 128,
              borderRadius: '50%',
              border: '2.5px solid #FAF4E6',
              boxShadow: '0 12px 30px rgba(15, 24, 34, 0.44), inset 0 0 16px rgba(0,0,0,0.2)',
              backgroundImage: `url(${spec.image})`,
              backgroundSize: '780px auto',
              backgroundPosition: `${loupePos.x}% ${loupePos.y}%`,
              filter: artFilter,
              pointerEvents: 'none',
              overflow: 'hidden'
            }}
          >
            {/* Delicate optical crosshair inside glass lens */}
            <div
              style={{
                position: 'absolute',
                left: '50%',
                top: '50%',
                width: 16,
                height: 16,
                transform: 'translate(-50%, -50%)',
                border: '1px solid rgba(255,250,240,0.65)',
                borderRadius: '50%'
              }}
            />
            <span
              style={{
                position: 'absolute',
                bottom: 7,
                left: '50%',
                transform: 'translateX(-50%)',
                background: 'rgba(20, 32, 42, 0.74)',
                color: '#F7F2E8',
                fontFamily: 'var(--font-sans)',
                fontSize: 8.5,
                letterSpacing: 0.8,
                padding: '2px 8px',
                borderRadius: 999,
                whiteSpace: 'nowrap'
              }}
            >
              2.4× 拖动探画
            </span>
          </div>
        )}

        {/* In-Painting Ecological Hotspots (Hidden in Pure Art Mode) */}
        {!pureArtMode &&
          spec.hotspots.map((hs, idx) => (
            <button
              key={hs.id}
              className={`museum-hotspot ${activeHotspotIdx === idx ? 'active' : ''}`}
              style={{ left: `${hs.x}%`, top: `${hs.y}%` }}
              onClick={(e) => {
                e.stopPropagation();
                handleSelectHotspot(idx);
              }}
              title={hs.label}
            >
              {hs.index}
            </button>
          ))}

        {/* Bottom-of-Painting Title Bar */}
        {!pureArtMode && (
          <div
            style={{
              position: 'absolute',
              bottom: 10,
              left: 18,
              right: 18,
              zIndex: 11,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              gap: 8,
              pointerEvents: 'none'
            }}
          >
            <div>
              <div
                style={{
                  fontFamily: 'var(--font-sans)',
                  fontSize: 9,
                  letterSpacing: 1.4,
                  color: '#5C5447',
                  marginBottom: 2
                }}
              >
                {spec.english} · {spec.ecoTheme}
              </div>
              <h2
                style={{
                  margin: 0,
                  fontSize: 18.5,
                  fontWeight: 600,
                  letterSpacing: 1.5,
                  color: '#1A2329',
                  whiteSpace: 'nowrap'
                }}
              >
                {spec.title}
              </h2>
            </div>

            <button
              onClick={(e) => {
                e.stopPropagation();
                museumAudio.playPinSelect(2);
                setLoupeOn(false);
                setZoomed((z) => !z);
              }}
              style={{
                pointerEvents: 'auto',
                fontFamily: 'var(--font-sans)',
                fontSize: 10,
                color: zoomed ? '#FAF6EE' : spec.accent,
                background: zoomed ? spec.accent : 'rgba(252, 249, 242, 0.9)',
                border: `1px solid ${spec.accent}`,
                padding: '3px 10px',
                borderRadius: 999,
                cursor: 'pointer',
                flexShrink: 0,
                whiteSpace: 'nowrap'
              }}
            >
              {zoomed ? '还原全幅' : '特写聚焦'}
            </button>
          </div>
        )}
      </section>

      {/* LOWER CURATORIAL INTERACTIVE DECK */}
      {!pureArtMode && (
        <section
          className="scroll-clean"
          style={{
            flex: 1,
            minHeight: 0,
            padding: '4px 18px 8px',
            display: 'flex',
            flexDirection: 'column',
            gap: 9
          }}
        >
          {/* 1. PER-PAINTING UNIQUE SIGNATURE INTERACTIVE INSTRUMENT */}
          <div
            style={{
              background: '#FCF9F2',
              border: '1px solid rgba(154, 126, 76, 0.34)',
              borderRadius: 12,
              padding: '9px 12px',
              display: 'flex',
              flexDirection: 'column',
              gap: 6
            }}
          >
            {/* MONET: Impressionist Daylight & Water Lily Rhythm Slider */}
            {paintingId === 'monet' && (
              <>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    fontFamily: 'var(--font-sans)',
                    fontSize: 10.5,
                    color: '#544C40'
                  }}
                >
                  <span>印象派外光时辰仪（拖动调光）</span>
                  <strong style={{ color: '#2F5D62' }}>{monetTimeLabel}</strong>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={monetLight}
                  onChange={(e) => setMonetLight(Number(e.target.value))}
                  className="museum-range"
                  style={{
                    background: 'linear-gradient(90deg, #5A70A4 0%, #7BB09D 50%, #DC9868 100%)'
                  }}
                />
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontFamily: 'var(--font-sans)',
                    fontSize: 9,
                    color: '#847A6A'
                  }}
                >
                  <span>晨曦 06:00（微绽）</span>
                  <span>正午 12:30（盛放）</span>
                  <span>暮色 18:30（收拢）</span>
                </div>
              </>
            )}

            {/* HOKUSAI: Before/After Golden Spiral & Wave Mechanics Curtain Slider */}
            {paintingId === 'hokusai' && (
              <>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    fontFamily: 'var(--font-sans)',
                    fontSize: 10.5,
                    color: '#544C40'
                  }}
                >
                  <span>浮世绘原作 ↔ 黄金螺旋与涌浪剖面拉帘</span>
                  <strong style={{ color: '#1E466E' }}>{Math.round(100 - hokusaiSplit)}% 透视剖析</strong>
                </div>
                <input
                  type="range"
                  min={10}
                  max={90}
                  value={hokusaiSplit}
                  onChange={(e) => setHokusaiSplit(Number(e.target.value))}
                  className="museum-range"
                  style={{
                    background: 'linear-gradient(90deg, #1E466E 0%, #6A94B8 55%, #DFD3BC 100%)'
                  }}
                />
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontFamily: 'var(--font-sans)',
                    fontSize: 9,
                    color: '#847A6A'
                  }}
                >
                  <span>← 展开力学剖面线</span>
                  <span>滑动对比原作与科学构图 →</span>
                </div>
              </>
            )}

            {/* VAN GOGH: Real Pigment & Botanical Color Picker */}
            {paintingId === 'vangogh' && (
              <>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    fontFamily: 'var(--font-sans)',
                    fontSize: 10.5,
                    color: '#544C40'
                  }}
                >
                  <span>画中颜料与植物色谱取色器</span>
                  <strong style={{ color: activeSwatch.hex }}>{activeSwatch.name}</strong>
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  {spec.swatches.map((sw, i) => (
                    <button
                      key={sw.name}
                      onClick={() => {
                        museumAudio.playPinSelect(i);
                        setVangoghSwatchIdx(i);
                      }}
                      style={{
                        flex: 1,
                        height: 22,
                        borderRadius: 6,
                        background: sw.hex,
                        border:
                          vangoghSwatchIdx === i ? '2px solid #1A2126' : '1px solid rgba(26,33,38,0.18)',
                        transform: vangoghSwatchIdx === i ? 'scale(1.06)' : 'scale(1)',
                        cursor: 'pointer',
                        transition: 'transform 0.16s ease'
                      }}
                      title={sw.name}
                    />
                  ))}
                </div>
                <div style={{ fontFamily: 'var(--font-sans)', fontSize: 10, color: '#585044' }}>
                  <b>颜料</b>：{activeSwatch.mineral} ｜ <b>自然成因</b>：{activeSwatch.natureLink}
                </div>
              </>
            )}

            {/* ROUSSEAU: 4-Layer Vertical Rainforest Elevation Slicer */}
            {paintingId === 'rousseau' && spec.rainforestLayers && (
              <>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    fontFamily: 'var(--font-sans)',
                    fontSize: 10.5,
                    color: '#544C40'
                  }}
                >
                  <span>雨林垂直生态切片仪</span>
                  <strong style={{ color: '#285238' }}>
                    {activeLayer?.name} ({activeLayer?.altitude})
                  </strong>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 5 }}>
                  {spec.rainforestLayers.map((layer, idx) => (
                    <button
                      key={layer.id}
                      onClick={() => {
                        museumAudio.playPinSelect(idx);
                        setRousseauLayerIdx(idx);
                      }}
                      style={{
                        padding: '5px 2px',
                        borderRadius: 7,
                        border: `1px solid ${rousseauLayerIdx === idx ? '#285238' : 'rgba(26,33,38,0.16)'}`,
                        background: rousseauLayerIdx === idx ? '#285238' : '#F4EFE6',
                        color: rousseauLayerIdx === idx ? '#FAF6EE' : '#4E473C',
                        fontFamily: 'var(--font-sans)',
                        fontSize: 9.5,
                        cursor: 'pointer'
                      }}
                    >
                      {layer.name.replace('层', '')}
                    </button>
                  ))}
                </div>
                <div style={{ fontFamily: 'var(--font-sans)', fontSize: 10, color: '#524B40', lineHeight: 1.45 }}>
                  {activeLayer?.desc}
                </div>
              </>
            )}

            {/* SONG/QING LOTUS: Aged Paper vs Restored Mineral Pigment Slider */}
            {paintingId === 'song' && (
              <>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    fontFamily: 'var(--font-sans)',
                    fontSize: 10.5,
                    color: '#544C40'
                  }}
                >
                  <span>古画岁月纸色 ↔ 矿物颜料初色润色</span>
                  <strong style={{ color: '#8D3B46' }}>
                    {lotusRestore < 35 ? '三百年古纸原貌' : lotusRestore > 70 ? '矿物初色复原' : '温润过渡态'}
                  </strong>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={lotusRestore}
                  onChange={(e) => setLotusRestore(Number(e.target.value))}
                  className="museum-range"
                  style={{
                    background: 'linear-gradient(90deg, #C7BA9F 0%, #A9A678 50%, #D85E6B 100%)'
                  }}
                />
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontFamily: 'var(--font-sans)',
                    fontSize: 9,
                    color: '#847A6A'
                  }}
                >
                  <span>岁月氧化宣纸</span>
                  <span>胭脂 · 石绿 · 花青初色</span>
                </div>
              </>
            )}
          </div>

          {/* 2. MODE SWITCH: HOTSPOT SCIENCE EXPLORATION vs IN-HALL MICRO-THEATER STAMP */}
          <div style={{ display: 'flex', gap: 6 }}>
            <button
              onClick={() => setDeckTab('explore')}
              style={{
                flex: 1,
                padding: '6px 8px',
                borderRadius: 8,
                border: `1px solid ${deckTab === 'explore' ? spec.accent : 'rgba(26,33,38,0.14)'}`,
                background: deckTab === 'explore' ? 'rgba(47,93,98,0.09)' : '#FCF9F2',
                color: deckTab === 'explore' ? spec.accent : '#6B6254',
                fontFamily: 'var(--font-sans)',
                fontSize: 11,
                fontWeight: deckTab === 'explore' ? 600 : 400,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 5,
                cursor: 'pointer'
              }}
            >
              <Sparkles size={12} />
              <span>画中博物考 ({activeHotspot.index}/03)</span>
            </button>

            <button
              onClick={() => setDeckTab('theater')}
              style={{
                flex: 1,
                padding: '6px 8px',
                borderRadius: 8,
                border: `1px solid ${deckTab === 'theater' ? '#A63D33' : 'rgba(26,33,38,0.14)'}`,
                background: deckTab === 'theater' ? 'rgba(166,61,51,0.08)' : '#FCF9F2',
                color: deckTab === 'theater' ? '#A63D33' : '#6B6254',
                fontFamily: 'var(--font-sans)',
                fontSize: 11,
                fontWeight: deckTab === 'theater' ? 600 : 400,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 5,
                cursor: 'pointer'
              }}
            >
              <Stamp size={12} />
              <span>本幕微剧场 {isStamped ? '· 已集印' : '· 领印章'}</span>
            </button>
          </div>

          {/* 3A. EDITORIAL SCIENCE ANNOTATION CARD */}
          {deckTab === 'explore' && (
            <article
              key={activeHotspot.id}
              className="card-fade"
              style={{
                background: '#FCF9F2',
                borderLeft: `3px solid ${spec.accent}`,
                borderTop: '1px solid rgba(26,33,38,0.08)',
                borderRight: '1px solid rgba(26,33,38,0.08)',
                borderBottom: '1px solid rgba(26,33,38,0.08)',
                borderRadius: '4px 12px 12px 4px',
                padding: '10px 13px',
                display: 'flex',
                flexDirection: 'column',
                gap: 5
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 6 }}>
                <span style={{ fontSize: 13.5, fontWeight: 600, color: spec.accent, letterSpacing: 0.6 }}>
                  {activeHotspot.title}
                </span>
                <span style={{ fontFamily: 'Georgia, serif', fontStyle: 'italic', fontSize: 10, color: '#877B69' }}>
                  {activeHotspot.latin}
                </span>
              </div>
              <div
                style={{
                  fontFamily: 'var(--font-sans)',
                  fontSize: 10.5,
                  color: '#7C6D53',
                  background: 'rgba(154,126,76,0.09)',
                  padding: '3px 8px',
                  borderRadius: 6
                }}
              >
                画艺笔触：{activeHotspot.artNote}
              </div>
              <p
                style={{
                  margin: 0,
                  fontFamily: 'var(--font-sans)',
                  fontSize: 11.2,
                  lineHeight: 1.62,
                  color: '#3B362E'
                }}
              >
                {activeHotspot.scienceBody}
              </p>

              {/* Quick Hotspot Pill Selector */}
              <div style={{ display: 'flex', gap: 6, marginTop: 2 }}>
                {spec.hotspots.map((hs, i) => (
                  <button
                    key={hs.id}
                    onClick={() => handleSelectHotspot(i)}
                    style={{
                      flex: 1,
                      padding: '4px 4px',
                      borderRadius: 6,
                      border: `1px solid ${activeHotspotIdx === i ? spec.accent : 'rgba(26,33,38,0.14)'}`,
                      background: activeHotspotIdx === i ? spec.accent : 'transparent',
                      color: activeHotspotIdx === i ? '#FAF6EE' : '#655D50',
                      fontFamily: 'var(--font-sans)',
                      fontSize: 10,
                      cursor: 'pointer'
                    }}
                  >
                    {hs.index} {hs.label}
                  </button>
                ))}
              </div>
            </article>
          )}

          {/* 3B. MICRO-THEATER ECOLOGICAL CHOICE & COLLECTIBLE VERMILION MUSEUM STAMP */}
          {deckTab === 'theater' && (
            <div
              className="card-fade"
              style={{
                background: '#FCF9F2',
                border: '1px solid rgba(166, 61, 51, 0.28)',
                borderRadius: 12,
                padding: '11px 13px',
                display: 'flex',
                flexDirection: 'column',
                gap: 7,
                position: 'relative',
                overflow: 'hidden'
              }}
            >
              <div style={{ fontFamily: 'var(--font-sans)', fontSize: 10.5, color: '#7C6D53', lineHeight: 1.5 }}>
                {spec.theater.sceneWhisper}
              </div>
              <div style={{ fontSize: 12.5, fontWeight: 600, color: '#1A2329' }}>{spec.theater.question}</div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {spec.theater.options.map((opt) => {
                  const selected = chosenOptId === opt.id;
                  return (
                    <button
                      key={opt.id}
                      onClick={() => handleTheaterOption(opt.id)}
                      style={{
                        textAlign: 'left',
                        padding: '8px 10px',
                        borderRadius: 8,
                        border: `1px solid ${
                          selected
                            ? opt.isOptimal
                              ? '#2F5D62'
                              : '#A63D33'
                            : 'rgba(26,33,38,0.16)'
                        }`,
                        background: selected
                          ? opt.isOptimal
                            ? 'rgba(47,93,98,0.1)'
                            : 'rgba(166,61,51,0.08)'
                          : '#F7F3EA',
                        color: '#2B2620',
                        fontFamily: 'var(--font-sans)',
                        fontSize: 11,
                        lineHeight: 1.45,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: 6
                      }}
                    >
                      <CheckCircle2
                        size={14}
                        style={{
                          marginTop: 1,
                          flexShrink: 0,
                          color: selected ? (opt.isOptimal ? '#2F5D62' : '#A63D33') : '#9E9484'
                        }}
                      />
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>

              {chosenOption && (
                <div
                  style={{
                    marginTop: 2,
                    padding: '8px 10px',
                    borderRadius: 8,
                    background: 'rgba(47, 93, 98, 0.08)',
                    fontFamily: 'var(--font-sans)',
                    fontSize: 11,
                    lineHeight: 1.55,
                    color: '#24464A',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 10
                  }}
                >
                  <span>{chosenOption.feedback}</span>
                  {/* Authentic Vermilion Chinese Exhibition Seal Stamp */}
                  <div
                    className="stamp-seal"
                    style={{
                      width: 52,
                      height: 52,
                      flexShrink: 0,
                      borderRadius: 8,
                      border: '2px solid #A63D33',
                      color: '#A63D33',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontFamily: 'var(--font-serif)',
                      fontWeight: 700,
                      fontSize: 11,
                      lineHeight: 1.15,
                      letterSpacing: 1,
                      background: 'rgba(255, 250, 244, 0.85)'
                    }}
                  >
                    <span>{spec.theater.stampName.slice(0, 2)}</span>
                    <span>{spec.theater.stampName.slice(2)}</span>
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* BOTTOM GALLERY HALL NAVIGATION BAR */}
      {!pureArtMode && (
        <nav
          aria-label="展厅切换"
          style={{
            flexShrink: 0,
            padding: '7px 12px max(10px, env(safe-area-inset-bottom))',
            borderTop: '1px solid rgba(26, 33, 38, 0.12)',
            background: '#F4EFE6',
            display: 'grid',
            gridTemplateColumns: 'repeat(6, 1fr)',
            gap: 4
          }}
        >
          {PAINTING_ORDER.map((pid) => {
            const item = MASTERPIECES[pid];
            const active = pid === paintingId;
            const stamped = collectedStamps.includes(pid);
            return (
              <button
                key={pid}
                onClick={() => onSelectPainting(pid)}
                style={{
                  position: 'relative',
                  padding: '6px 2px',
                  borderRadius: 8,
                  border: 'none',
                  background: active ? '#1E353A' : 'transparent',
                  color: active ? '#FAF6EE' : '#655C4F',
                  fontFamily: 'var(--font-sans)',
                  fontSize: 10,
                  fontWeight: active ? 600 : 400,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap'
                }}
              >
                {item.shortNav}
                {stamped && (
                  <span
                    style={{
                      position: 'absolute',
                      top: 2,
                      right: 3,
                      width: 5,
                      height: 5,
                      borderRadius: '50%',
                      background: active ? '#E8C57B' : '#A63D33'
                    }}
                  />
                )}
              </button>
            );
          })}

          <button
            onClick={onGoTicket}
            style={{
              padding: '6px 2px',
              borderRadius: 8,
              border: '1px solid rgba(154, 126, 76, 0.55)',
              background: 'rgba(154, 126, 76, 0.14)',
              color: '#5C441E',
              fontFamily: 'var(--font-sans)',
              fontSize: 10,
              fontWeight: 600,
              cursor: 'pointer',
              whiteSpace: 'nowrap'
            }}
          >
            票根({collectedStamps.length})
          </button>
        </nav>
      )}
    </div>
  );
};
