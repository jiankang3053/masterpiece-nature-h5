import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Download, RefreshCw } from 'lucide-react';
import { MASTERPIECES, PAINTING_ORDER, TICKET_EPIGRAPHS } from '../data/masterpieces';
import type { PaintingId } from '../data/masterpieces';
import { museumAudio } from '../audio/museumAudio';

interface MuseumTicketProps {
  collectedStamps: PaintingId[];
  initialPainting?: PaintingId;
  onBackHall: (id: PaintingId) => void;
}

type TicketTheme = 'linen' | 'night';

function loadImg(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const im = new Image();
    im.crossOrigin = 'anonymous';
    im.onload = () => resolve(im);
    im.onerror = reject;
    im.src = src;
  });
}

/**
 * FINALE: PALACE-MUSEUM / MET-GRADE SOUVENIR EXHIBITION TICKET & STAMP POSTER (1080 × 1620 PNG)
 */
export const MuseumTicket: React.FC<MuseumTicketProps> = ({
  collectedStamps,
  initialPainting = 'monet',
  onBackHall
}) => {
  const [selectedId, setSelectedId] = useState<PaintingId>(initialPainting);
  const [theme, setTheme] = useState<TicketTheme>('linen');
  const [viewerName, setViewerName] = useState('入画观展人');
  const [epigraphIdx, setEpigraphIdx] = useState(0);
  const [ticketUrl, setTicketUrl] = useState('');

  const serial = useMemo(() => {
    const num = 202700 + ((collectedStamps.length * 137 + PAINTING_ORDER.indexOf(selectedId) * 53 + 412) % 8999);
    return `EXH. ${num}`;
  }, [collectedStamps.length, selectedId]);

  useEffect(() => {
    let cancelled = false;
    const spec = MASTERPIECES[selectedId];

    const renderTicket = async () => {
      try {
        const img = await loadImg(spec.image);
        if (cancelled) return;

        const W = 1080;
        const H = 1620;
        const canvas = document.createElement('canvas');
        canvas.width = W;
        canvas.height = H;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const isLinen = theme === 'linen';
        const bgOuter = isLinen ? '#EAE2D3' : '#0E1519';
        const bgCard = isLinen ? '#F8F4EB' : '#162127';
        const inkMain = isLinen ? '#182026' : '#F3EEE3';
        const inkSub = isLinen ? '#6B6254' : '#A9B2B0';
        const bronze = isLinen ? '#9A7E4C' : '#CFAF74';
        const hairline = isLinen ? 'rgba(24,32,38,0.16)' : 'rgba(243,238,227,0.18)';

        // 1. Archival Desk Background
        ctx.fillStyle = bgOuter;
        ctx.fillRect(0, 0, W, H);

        // 2. Main Perforated Museum Ticket Body
        const tx = 54;
        const ty = 54;
        const tw = W - 108;
        const th = H - 108;
        const tearY = 1235;

        ctx.save();
        ctx.fillStyle = bgCard;
        ctx.beginPath();
        ctx.roundRect(tx, ty, tw, th, 26);
        ctx.fill();

        // Ticket border hairline
        ctx.strokeStyle = bronze;
        ctx.lineWidth = 2.5;
        ctx.strokeRect(tx + 20, ty + 20, tw - 40, th - 40);

        // Semicircular ticket tear notches on left & right at tearY
        ctx.fillStyle = bgOuter;
        ctx.beginPath();
        ctx.arc(tx, tearY, 26, 0, Math.PI * 2);
        ctx.arc(tx + tw, tearY, 26, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Perforation dashed tear line
        ctx.save();
        ctx.strokeStyle = hairline;
        ctx.lineWidth = 2;
        ctx.setLineDash([10, 10]);
        ctx.beginPath();
        ctx.moveTo(tx + 36, tearY);
        ctx.lineTo(tx + tw - 36, tearY);
        ctx.stroke();
        ctx.restore();

        // 3. Top Header Metadata
        ctx.fillStyle = inkSub;
        ctx.font = '500 22px "PingFang SC", sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText('NATURE IN MASTERPIECES · DIGITAL MUSEUM TICKET', tx + 52, ty + 78);
        ctx.textAlign = 'right';
        ctx.fillStyle = bronze;
        ctx.font = '600 22px monospace';
        ctx.fillText(serial, tx + tw - 52, ty + 78);

        // 4. Masterpiece Arch Plate Frame
        const px = tx + 52;
        const py = ty + 114;
        const pw = tw - 104;
        const ph = 660;

        ctx.save();
        ctx.beginPath();
        ctx.roundRect(px, py, pw, ph, [220, 220, 16, 16]);
        ctx.clip();

        const sc = Math.max(pw / img.width, ph / img.height);
        const dw = img.width * sc;
        const dh = img.height * sc;
        ctx.drawImage(img, px + (pw - dw) / 2, py + (ph - dh) / 2, dw, dh);

        // Subtle museum glaze vignette at bottom of artwork
        const vg = ctx.createLinearGradient(0, py + ph - 160, 0, py + ph);
        vg.addColorStop(0, 'rgba(16, 24, 30, 0)');
        vg.addColorStop(1, 'rgba(16, 24, 30, 0.56)');
        ctx.fillStyle = vg;
        ctx.fillRect(px, py + ph - 160, pw, 160);

        ctx.fillStyle = 'rgba(250, 246, 238, 0.94)';
        ctx.font = '400 22px "PingFang SC", sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(spec.english, px + 30, py + ph - 28);
        ctx.restore();

        // Gold arch hairline border
        ctx.strokeStyle = bronze;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(px, py, pw, ph, [220, 220, 16, 16]);
        ctx.stroke();

        // 5. Real Extracted 5-Color Pigment Swatch Row
        const swY = py + ph + 44;
        ctx.fillStyle = inkSub;
        ctx.font = '400 20px "PingFang SC", sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText('画中自然色谱', px, swY + 8);

        spec.swatches.forEach((sw, i) => {
          const cx = px + 168 + i * 144;
          ctx.fillStyle = sw.hex;
          ctx.beginPath();
          ctx.arc(cx, swY, 15, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = hairline;
          ctx.lineWidth = 2;
          ctx.stroke();

          ctx.fillStyle = inkSub;
          ctx.font = '400 18px "PingFang SC", sans-serif';
          ctx.fillText(sw.name, cx + 24, swY + 7);
        });

        // 6. Exhibition Title & Curatorial Info
        const infoY = swY + 88;
        ctx.textAlign = 'left';
        ctx.fillStyle = inkMain;
        ctx.font = '600 54px "Songti SC", "Noto Serif SC", "SimSun", Georgia, serif';
        ctx.fillText('入画见万物', px, infoY);

        ctx.fillStyle = bronze;
        ctx.font = '500 24px "Songti SC", "SimSun", serif';
        ctx.fillText(`典藏展厅：${spec.title} · ${spec.ecoTheme}`, px, infoY + 46);

        // Right-aligned viewer signature
        const cleanName = viewerName.trim() || '入画观展人';
        ctx.textAlign = 'right';
        ctx.fillStyle = inkMain;
        ctx.font = '500 26px "Songti SC", "SimSun", serif';
        ctx.fillText(`观展留念 · ${cleanName}`, px + pw, infoY - 4);
        ctx.fillStyle = inkSub;
        ctx.font = '400 19px "PingFang SC", sans-serif';
        ctx.fillText(spec.museumCredit, px + pw, infoY + 42);

        // Poetic Epigraph Quote
        ctx.textAlign = 'left';
        ctx.fillStyle = inkMain;
        ctx.font = '400 27px "Songti SC", "Noto Serif SC", "SimSun", serif';
        ctx.fillText(`「${TICKET_EPIGRAPHS[epigraphIdx]}」`, px, infoY + 122);

        // 7. Lower Perforated Stub: 5 Collectible Vermilion Museum Stamps + Barcode!
        const stubY = tearY + 58;
        ctx.fillStyle = inkSub;
        ctx.font = '500 20px "PingFang SC", sans-serif';
        ctx.fillText(`五幕自然博物集章印记（已收集 ${collectedStamps.length} / 5）`, px, stubY);

        PAINTING_ORDER.forEach((pid, idx) => {
          const item = MASTERPIECES[pid];
          const got = collectedStamps.includes(pid);
          const sx = px + idx * 124;
          const sy = stubY + 32;
          const sz = 104;

          ctx.save();
          if (got) {
            ctx.translate(sx + sz / 2, sy + sz / 2);
            ctx.rotate((idx % 2 === 0 ? -1 : 1) * 0.06);
            ctx.translate(-(sx + sz / 2), -(sy + sz / 2));
          }

          ctx.strokeStyle = got ? '#B03D33' : hairline;
          ctx.lineWidth = got ? 4 : 2;
          ctx.beginPath();
          ctx.roundRect(sx, sy, sz, sz, 14);
          ctx.stroke();

          if (got) {
            ctx.fillStyle = 'rgba(176, 61, 51, 0.08)';
            ctx.fill();
            ctx.strokeStyle = 'rgba(176, 61, 51, 0.55)';
            ctx.lineWidth = 1.5;
            ctx.strokeRect(sx + 8, sy + 8, sz - 16, sz - 16);
          }

          ctx.fillStyle = got ? '#B03D33' : inkSub;
          ctx.globalAlpha = got ? 1 : 0.45;
          ctx.textAlign = 'center';
          ctx.font = '700 26px "Songti SC", "SimSun", serif';
          ctx.fillText(item.theater.stampName.slice(0, 2), sx + sz / 2, sy + 46);
          ctx.fillText(item.theater.stampName.slice(2), sx + sz / 2, sy + 78);
          ctx.restore();
        });

        // Crisp decorative museum barcode on bottom-right stub
        let bx = px + pw - 216;
        const bars = [4, 2, 6, 2, 3, 5, 2, 4, 2, 6, 3, 2, 5, 2, 4, 3, 5, 2, 3, 4];
        ctx.fillStyle = inkMain;
        bars.forEach((wBar, i) => {
          if (i % 2 === 0) ctx.fillRect(bx, stubY + 40, wBar * 2.1, 84);
          bx += wBar * 2.1 + 2.8;
        });
        ctx.fillStyle = inkSub;
        ctx.font = '400 17px monospace';
        ctx.textAlign = 'right';
        ctx.fillText('ADMIT ONE · 2027 ARCHIVE', px + pw, stubY + 150);

        setTicketUrl(canvas.toDataURL('image/png'));
      } catch {
        // Ignore transient image decode abort
      }
    };

    renderTicket();
    return () => {
      cancelled = true;
    };
  }, [selectedId, theme, viewerName, epigraphIdx, collectedStamps, serial]);

  const handleDownload = () => {
    if (!ticketUrl) return;
    museumAudio.playStampSeal();
    const a = document.createElement('a');
    a.download = `入画见万物-观展纪念票根-${serial}.png`;
    a.href = ticketUrl;
    a.click();
  };

  return (
    <div
      className="scroll-clean"
      style={{
        width: '100%',
        height: '100%',
        padding: '14px 18px 22px',
        display: 'flex',
        flexDirection: 'column',
        gap: 11
      }}
    >
      {/* Top Bar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <button
          onClick={() => onBackHall(selectedId)}
          style={{
            border: '1px solid rgba(26,33,38,0.18)',
            background: '#FCF9F2',
            borderRadius: 999,
            padding: '5px 11px',
            fontFamily: 'var(--font-sans)',
            fontSize: 11,
            color: '#2B343A',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
            cursor: 'pointer'
          }}
        >
          <ArrowLeft size={13} /> 返回展厅
        </button>

        <span style={{ fontSize: 14, fontWeight: 600, letterSpacing: 2, color: '#1A2329' }}>
          观展纪念票根
        </span>

        <button
          onClick={() => {
            museumAudio.playPinSelect(3);
            setEpigraphIdx((i) => (i + 1) % TICKET_EPIGRAPHS.length);
          }}
          title="切换票根寄语"
          style={{
            width: 30,
            height: 30,
            borderRadius: 999,
            border: '1px solid rgba(154,126,76,0.45)',
            background: '#FCF9F2',
            color: '#7B6134',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer'
          }}
        >
          <RefreshCw size={13} />
        </button>
      </div>

      {/* Live 1080×1620 Museum Souvenir Ticket Preview */}
      <div
        style={{
          width: '100%',
          maxWidth: 282,
          margin: '0 auto',
          borderRadius: 12,
          overflow: 'hidden',
          border: '1px solid rgba(154, 126, 76, 0.4)',
          boxShadow: '0 16px 38px rgba(24, 30, 34, 0.16)'
        }}
      >
        {ticketUrl && (
          <img
            src={ticketUrl}
            alt="入画见万物 观展纪念票根海报"
            style={{ width: '100%', display: 'block' }}
          />
        )}
      </div>

      {/* Customization Panel */}
      <div
        style={{
          background: '#FCF9F2',
          border: '1px solid rgba(154, 126, 76, 0.36)',
          borderRadius: 14,
          padding: '11px 12px',
          display: 'flex',
          flexDirection: 'column',
          gap: 9
        }}
      >
        {/* Choose any of the 5 Masterpieces as Ticket Cover */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 5 }}>
          {PAINTING_ORDER.map((pid) => {
            const m = MASTERPIECES[pid];
            const active = pid === selectedId;
            return (
              <button
                key={pid}
                onClick={() => {
                  museumAudio.playPinSelect(PAINTING_ORDER.indexOf(pid));
                  setSelectedId(pid);
                }}
                style={{
                  padding: '5px 2px',
                  borderRadius: 7,
                  border: `1px solid ${active ? '#1E353A' : 'rgba(26,33,38,0.16)'}`,
                  background: active ? '#1E353A' : '#F4EFE6',
                  color: active ? '#FAF6EE' : '#585044',
                  fontFamily: 'var(--font-sans)',
                  fontSize: 10,
                  cursor: 'pointer'
                }}
              >
                {m.shortNav}
              </button>
            );
          })}
        </div>

        {/* Paper Style + Custom Signature */}
        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          <button
            onClick={() => setTheme('linen')}
            style={{
              padding: '6px 10px',
              borderRadius: 8,
              border: `1px solid ${theme === 'linen' ? '#9A7E4C' : 'rgba(26,33,38,0.16)'}`,
              background: theme === 'linen' ? 'rgba(154,126,76,0.14)' : 'transparent',
              color: '#3A3124',
              fontFamily: 'var(--font-sans)',
              fontSize: 10.5,
              cursor: 'pointer',
              whiteSpace: 'nowrap'
            }}
          >
            暖宣纸版
          </button>
          <button
            onClick={() => setTheme('night')}
            style={{
              padding: '6px 10px',
              borderRadius: 8,
              border: `1px solid ${theme === 'night' ? '#1E353A' : 'rgba(26,33,38,0.16)'}`,
              background: theme === 'night' ? '#1E353A' : 'transparent',
              color: theme === 'night' ? '#FAF6EE' : '#3A3124',
              fontFamily: 'var(--font-sans)',
              fontSize: 10.5,
              cursor: 'pointer',
              whiteSpace: 'nowrap'
            }}
          >
            夜展松烟
          </button>
          <input
            type="text"
            maxLength={8}
            value={viewerName}
            onChange={(e) => setViewerName(e.target.value)}
            placeholder="观展留名"
            style={{
              flex: 1,
              minWidth: 0,
              padding: '6px 9px',
              borderRadius: 8,
              border: '1px solid rgba(26,33,38,0.2)',
              background: '#FFFFFF',
              fontFamily: 'var(--font-serif)',
              fontSize: 11.5,
              color: '#1A2329',
              outline: 'none'
            }}
          />
        </div>

        <button className="museum-btn-primary" style={{ padding: '10px 16px', fontSize: 12.5 }} onClick={handleDownload}>
          <Download size={14} /> 保存高清文创票根海报 (PNG)
        </button>

        <div
          style={{
            textAlign: 'center',
            fontFamily: 'var(--font-sans)',
            fontSize: 9.5,
            color: '#827868'
          }}
        >
          手机微信内可直接长按上方票根保存到相册
        </div>
      </div>
    </div>
  );
};
