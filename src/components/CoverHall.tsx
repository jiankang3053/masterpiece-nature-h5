import React from 'react';
import { Volume2, VolumeX, ArrowRight } from 'lucide-react';
import { MASTERPIECES, PAINTING_ORDER } from '../data/masterpieces';
import type { PaintingId } from '../data/masterpieces';

interface CoverHallProps {
  muted: boolean;
  stampCount: number;
  onToggleMute: () => void;
  onEnterHall: (id: PaintingId) => void;
}

export const CoverHall: React.FC<CoverHallProps> = ({
  muted,
  stampCount,
  onToggleMute,
  onEnterHall
}) => {
  const hero = MASTERPIECES.monet;

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        padding: '18px 20px 22px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        overflow: 'hidden'
      }}
    >
      {/* Antique Bronze Double Hairline Exhibition Frame */}
      <div
        style={{
          position: 'absolute',
          inset: 9,
          border: '1px solid rgba(154, 126, 76, 0.36)',
          pointerEvents: 'none'
        }}
      />

      {/* Top Museum Header */}
      <header
        style={{
          position: 'relative',
          zIndex: 2,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          paddingBottom: 9,
          borderBottom: '1px solid rgba(26, 33, 38, 0.12)',
          fontFamily: 'var(--font-sans)',
          fontSize: 10,
          letterSpacing: 2.2,
          color: '#6E6557'
        }}
      >
        <span>DIGITAL MUSEUM · 01—05</span>
        <button
          onClick={onToggleMute}
          style={{
            border: '1px solid rgba(26, 33, 38, 0.2)',
            borderRadius: 999,
            padding: '3px 10px',
            background: 'rgba(255, 255, 255, 0.6)',
            color: '#2B343A',
            fontFamily: 'var(--font-sans)',
            fontSize: 10,
            letterSpacing: 1,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 5,
            cursor: 'pointer'
          }}
        >
          {muted ? <VolumeX size={12} /> : <Volume2 size={12} />}
          <span>{muted ? '静音' : '自然声景'}</span>
        </button>
      </header>

      {/* Center Arch Frame Masterpiece Showcase */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          marginTop: 4
        }}
      >
        <div
          onClick={() => onEnterHall('monet')}
          role="button"
          tabIndex={0}
          style={{
            width: '100%',
            maxWidth: 312,
            height: 368,
            padding: 8,
            background: '#FCF9F2',
            border: '1px solid rgba(154, 126, 76, 0.5)',
            borderRadius: '156px 156px 12px 12px',
            boxShadow: '0 18px 40px rgba(28, 34, 40, 0.12)',
            cursor: 'pointer'
          }}
        >
          <div
            style={{
              width: '100%',
              height: '100%',
              borderRadius: '148px 148px 6px 6px',
              backgroundImage: `url(${hero.image})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center 62%',
              position: 'relative',
              overflow: 'hidden'
            }}
          >
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background:
                  'linear-gradient(180deg, rgba(20,34,48,0.06) 0%, transparent 40%, rgba(16,28,40,0.34) 100%)'
              }}
            />
            <div
              style={{
                position: 'absolute',
                bottom: 12,
                left: 14,
                right: 14,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-end',
                color: 'rgba(252, 249, 242, 0.94)',
                fontFamily: 'var(--font-sans)',
                fontSize: 9.5,
                letterSpacing: 1.2,
                textShadow: '0 1px 8px rgba(0,0,0,0.5)'
              }}
            >
              <span>CLAUDE MONET · NYMPHÉAS</span>
              <span>1906</span>
            </div>
          </div>
        </div>

        {/* Real Extracted Pigment Palette Swatch */}
        <div
          style={{
            marginTop: 10,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            fontFamily: 'var(--font-sans)',
            fontSize: 9.5,
            color: '#7C7262',
            letterSpacing: 1.4
          }}
        >
          <span>画中自然色谱</span>
          <div style={{ display: 'flex', gap: 5 }}>
            {hero.swatches.map((s) => (
              <span
                key={s.name}
                style={{
                  width: 9,
                  height: 9,
                  borderRadius: '50%',
                  background: s.hex,
                  border: '1px solid rgba(26,31,36,0.18)',
                  display: 'inline-block'
                }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Exhibition Title */}
      <div style={{ position: 'relative', zIndex: 2, textAlign: 'center', marginTop: 4 }}>
        <div
          style={{
            fontFamily: 'var(--font-sans)',
            fontSize: 9.5,
            letterSpacing: 3.4,
            color: '#2F5D62',
            marginBottom: 4
          }}
        >
          NATURE IN MASTERPIECES
        </div>
        <h1
          style={{
            margin: 0,
            fontSize: 34,
            fontWeight: 600,
            letterSpacing: 10,
            paddingLeft: 10,
            color: '#182026',
            lineHeight: 1.18
          }}
        >
          入画见万物
        </h1>
        <p
          style={{
            margin: '6px 0 0',
            fontSize: 12,
            lineHeight: 1.65,
            color: '#544D42',
            letterSpacing: 1
          }}
        >
          走进五幅东西方传世真迹，听见画笔背后真实的自然法则
        </p>
      </div>

      {/* 5 Clickable Masterpiece Exhibition Hall Previews */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          display: 'grid',
          gridTemplateColumns: 'repeat(5, 1fr)',
          gap: 6,
          marginTop: 6
        }}
      >
        {PAINTING_ORDER.map((pid) => {
          const m = MASTERPIECES[pid];
          return (
            <button
              key={pid}
              onClick={() => onEnterHall(pid)}
              style={{
                background: 'transparent',
                border: 'none',
                padding: 0,
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 4
              }}
            >
              <div
                style={{
                  width: '100%',
                  height: 40,
                  borderRadius: 4,
                  border: '1px solid rgba(26,31,36,0.2)',
                  backgroundImage: `url(${m.image})`,
                  backgroundSize: 'cover',
                  backgroundPosition: m.bgPos,
                  boxShadow: '0 2px 6px rgba(24,30,34,0.08)'
                }}
              />
              <span
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: 9.5,
                  color: '#4F473C',
                  letterSpacing: 0.4,
                  whiteSpace: 'nowrap'
                }}
              >
                {m.shortNav}
              </span>
            </button>
          );
        })}
      </div>

      {/* Primary Museum Entrance CTA */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 7,
          marginTop: 6
        }}
      >
        <button className="museum-btn-primary" onClick={() => onEnterHall('monet')}>
          <span>步入画境 · 开启观展</span>
          <ArrowRight size={15} />
        </button>
        <div
          style={{
            fontFamily: 'var(--font-sans)',
            fontSize: 9.5,
            color: '#847A6A',
            letterSpacing: 1.2
          }}
        >
          艺术主题沉浸式体验 × 自然科普互动剧场{stampCount > 0 ? ` · 已集印 ${stampCount}/5` : ''}
        </div>
      </div>
    </div>
  );
};
