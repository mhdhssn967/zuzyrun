import { useState } from 'react';
import { jsPDF } from 'jspdf';
import QRCode from 'qrcode';
import Swal from 'sweetalert2';
import { saveTokenBatchApi } from '../api/mouzy';

const PAGE_W_MM = 285.0;
const PAGE_H_MM = 420.0;
const COLS = 4;
const ROWS = 9;
const COUPON_W_MM = 71.5;
const COUPON_H_MM = 45.0;
const MARGIN_X_MM = 0;
const MARGIN_Y_MM = 7.5;
const GAP_MM = 0;
const PX_PER_MM = 200 / 25.4;
const QR_W_MM = 0.29 * COUPON_W_MM;
const QR_H_MM = QR_W_MM;
const QR_AREA = {
  x: 0.5898,
  y: 0.466 - (QR_H_MM / COUPON_H_MM) / 2,
  w: QR_W_MM / COUPON_W_MM,
  h: QR_H_MM / COUPON_H_MM,
};

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load ${src}`));
    img.src = src;
  });
}

function drawCutMarks(ctx, x, y, w, h) {
  const m = 1 * PX_PER_MM;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = Math.max(1, 0.2 * PX_PER_MM);
  const corners = [
    [x, y, 1, 1],
    [x + w, y, -1, 1],
    [x, y + h, 1, -1],
    [x + w, y + h, -1, -1],
  ];
  for (const [cx, cy, dx, dy] of corners) {
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + dx * m, cy);
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx, cy + dy * m);
    ctx.stroke();
  }
}

export default function TokenGenerator({ onClose, onSuccess }) {
  const [tokenSetName, setTokenSetName] = useState('');
  const [pageCount, setPageCount] = useState(1);
  const [generating, setGenerating] = useState(false);
  const [progress, setProgress] = useState('');

  const handleGenerate = async (e) => {
    e.preventDefault();
    const pages = Math.max(1, Math.min(500, Number(pageCount) || 1));
    const finalSetName = tokenSetName.trim() || `Mouzy_Tokens_${pages}pg_${Date.now()}`;
    setGenerating(true);
    setProgress('Loading template...');
    try {
      const bgImg = await loadImage('/qr/qrwhite.webp');
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: [PAGE_W_MM, PAGE_H_MM] });
      const canvasW = Math.round(PAGE_W_MM * PX_PER_MM);
      const canvasH = Math.round(PAGE_H_MM * PX_PER_MM);
      const couponPxW = COUPON_W_MM * PX_PER_MM;
      const couponPxH = COUPON_H_MM * PX_PER_MM;

      for (let p = 0; p < pages; p++) {
        setProgress(`Generating page ${p + 1} of ${pages}...`);
        const canvas = document.createElement('canvas');
        canvas.width = canvasW;
        canvas.height = canvasH;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvasW, canvasH);

        const pageTokenIds = [];
        for (let r = 0; r < ROWS; r++) {
          for (let c = 0; c < COLS; c++) {
            const tokenId = 'GLB-' + Math.random().toString(36).substring(2, 12).toUpperCase();
            pageTokenIds.push(tokenId);
            const x = (MARGIN_X_MM + c * (COUPON_W_MM + GAP_MM)) * PX_PER_MM;
            const y = (MARGIN_Y_MM + r * (COUPON_H_MM + GAP_MM)) * PX_PER_MM;

            ctx.drawImage(bgImg, x, y, couponPxW, couponPxH);

            const qrDataUrl = await QRCode.toDataURL(`https://zuzyrun.gamefaktory.com/?token=${tokenId}`, {
              width: 300,
              margin: 1,
              color: { dark: '#000000ff', light: '#FFFFFF' },
            });
            const qrImg = await loadImage(qrDataUrl);
            ctx.drawImage(
              qrImg,
              x + QR_AREA.x * couponPxW,
              y + QR_AREA.y * couponPxH,
              QR_AREA.w * couponPxW,
              QR_AREA.h * couponPxH
            );
            drawCutMarks(ctx, x, y, couponPxW, couponPxH);
          }
        }

        setProgress(`Saving page ${p + 1} tokens to database...`);
        const batchRes = await saveTokenBatchApi({
          tokenIds: pageTokenIds,
          setName: finalSetName,
          pages,
          coupons: pages * 36,
        });
        if (!batchRes?.success) {
          throw new Error(batchRes?.error || batchRes?.message || 'Database did not confirm token batch save.');
        }

        const imgData = canvas.toDataURL('image/jpeg', 0.92);
        if (p > 0) pdf.addPage([PAGE_W_MM, PAGE_H_MM], 'portrait');
        pdf.addImage(imgData, 'JPEG', 0, 0, PAGE_W_MM, PAGE_H_MM);
      }

      pdf.save(`${finalSetName}.pdf`);
      onSuccess?.({ set: finalSetName, pages, coupons: pages * 36, time: new Date().toLocaleString() });
      onClose();
      Swal.fire({ title: 'Generated!', text: `${pages * 36} tokens saved & PDF downloaded.`, icon: 'success', timer: 1800, showConfirmButton: false });
    } catch (err) {
      Swal.fire({ title: 'Error', text: err.message || 'Failed to generate tokens.', icon: 'error' });
    } finally {
      setGenerating(false);
      setProgress('');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm flex items-center justify-center p-3" onClick={() => !generating && onClose()}>
      <form onSubmit={handleGenerate} onClick={(e) => e.stopPropagation()} className="bg-white rounded-2xl w-full max-w-md overflow-hidden shadow-2xl">
        <div className="bg-[#1B6B2F] px-5 py-4 flex items-center justify-between text-white">
          <div className="font-extrabold text-base">Generate Bulk Tokens</div>
          <button type="button" disabled={generating} onClick={onClose} className="text-white/80 hover:text-white text-lg font-bold">✕</button>
        </div>
        <div className="p-5 flex flex-col gap-3.5">
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Set Name (Optional)</label>
            <input
              type="text"
              placeholder="e.g. X MAS"
              value={tokenSetName}
              onChange={(e) => setTokenSetName(e.target.value)}
              disabled={generating}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm outline-none focus:border-[#1B6B2F]"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Number of Pages (36 tokens/page)</label>
            <input
              type="number"
              min={1}
              max={500}
              required
              value={pageCount}
              onChange={(e) => setPageCount(e.target.value)}
              disabled={generating}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm outline-none focus:border-[#1B6B2F]"
            />
            <div className="text-[11px] text-slate-400 mt-1">
              Total tokens: <strong className="text-[#1B6B2F]">{(Math.max(1, Number(pageCount) || 1) * 36).toLocaleString()}</strong>
            </div>
          </div>
          {progress && (
            <div className="px-3 py-2 rounded-xl bg-[#E8F5E9] text-[#1B6B2F] text-xs font-bold">
              {progress}
            </div>
          )}
          <div className="grid grid-cols-2 gap-3 pt-2">
            <button type="button" disabled={generating} onClick={onClose} className="py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 font-bold text-xs">
              Cancel
            </button>
            <button type="submit" disabled={generating} className="py-2.5 rounded-xl bg-[#1B6B2F] hover:bg-[#145323] text-white font-extrabold text-xs disabled:opacity-50">
              {generating ? 'Generating...' : 'Generate & Download PDF'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
