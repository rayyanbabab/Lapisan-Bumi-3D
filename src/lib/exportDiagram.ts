import type { EarthLayer, Volcano } from '@/content/schema';
import type { ScaleMode } from '@/lib/profile/scale';
import { fmtAuto } from '@/lib/format';
import { ui } from '@/content/ui';

export async function exportScientificDiagram(opts: {
  layer: EarthLayer | null;
  volcano?: Volcano | null;
  scaleMode: ScaleMode;
  viewMode: string;
}): Promise<boolean> {
  const canvas = document.querySelector('canvas') as HTMLCanvasElement | null;
  if (!canvas) return false;

  const width = 1920;
  const height = 1080;
  const offscreen = document.createElement('canvas');
  offscreen.width = width;
  offscreen.height = height;
  const ctx = offscreen.getContext('2d');
  if (!ctx) return false;

  // 1. Dark space background
  ctx.fillStyle = '#050814';
  ctx.fillRect(0, 0, width, height);

  // 2. Draw 3D globe canvas centered/scaled
  try {
    const aspect = canvas.width / canvas.height;
    let dw = width;
    let dh = width / aspect;
    if (dh < height) {
      dh = height;
      dw = height * aspect;
    }
    const dx = (width - dw) / 2;
    const dy = (height - dh) / 2;
    ctx.drawImage(canvas, dx, dy, dw, dh);
  } catch {
    // In case WebGL canvas tainted or context lost
  }

  // 3. Subtle vignette overlay
  const grad = ctx.createRadialGradient(width / 2, height / 2, width * 0.25, width / 2, height / 2, width * 0.7);
  grad.addColorStop(0, 'rgba(5, 8, 20, 0)');
  grad.addColorStop(1, 'rgba(5, 8, 20, 0.65)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // 4. Header Bar
  ctx.fillStyle = 'rgba(11, 15, 25, 0.88)';
  ctx.strokeStyle = '#1f293d';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(40, 40, width - 80, 80, 12);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 26px system-ui, -apple-system, sans-serif';
  ctx.fillText('BumiLapis 3D · Diagram Geosains Interaktif', 70, 88);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '15px system-ui, -apple-system, sans-serif';
  const scaleText = opts.scaleMode === 'true' ? 'Skala Sebenarnya (1:1 Jari-jari)' : 'Skala Diperbesar (Exaggerated)';
  ctx.fillText(`Mode: ${opts.viewMode.toUpperCase()} · ${scaleText}`, 70, 108);

  // 5. Layer or Volcano Info Card (if selected)
  if (opts.layer) {
    const l = opts.layer;
    const cardW = 460;
    const cardH = 280;
    const cardX = 40;
    const cardY = height - cardH - 50;

    ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(cardX, cardY, cardW, cardH, 12);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 22px system-ui, -apple-system, sans-serif';
    ctx.fillText(l.name, cardX + 24, cardY + 46);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '14px system-ui, -apple-system, sans-serif';
    ctx.fillText(`${l.realm.toUpperCase()} · Wujud: ${l.state || 'Padat/Cair'}`, cardX + 24, cardY + 70);

    // Data table
    const rows = [
      ['Kedalaman / Ketinggian', `${fmtAuto(Math.abs(l.topKm))} s.d. ${fmtAuto(Math.abs(l.bottomKm))} km`],
      ['Suhu (Estimasi)', l.tempC ? `${l.tempC[0].toLocaleString('id-ID')} – ${l.tempC[1].toLocaleString('id-ID')} °C` : '—'],
      ['Tekanan', l.pressure ? `${l.pressure.min} – ${l.pressure.max} ${l.pressure.unit}` : '—'],
      ['Densitas', l.densityGcm3 ? `${l.densityGcm3[0]} – ${l.densityGcm3[1]} g/cm³` : '—'],
    ];

    let rowY = cardY + 115;
    ctx.font = '14px system-ui, -apple-system, sans-serif';
    rows.forEach(([label, val]) => {
      ctx.fillStyle = '#94a3b8';
      ctx.fillText(label, cardX + 24, rowY);
      ctx.fillStyle = '#f1f5f9';
      ctx.fillText(val, cardX + 220, rowY);
      rowY += 32;
    });
  } else if (opts.volcano) {
    const v = opts.volcano;
    const cardW = 490;
    const cardH = 260;
    const cardX = 40;
    const cardY = height - cardH - 50;

    ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(cardX, cardY, cardW, cardH, 12);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 22px system-ui, -apple-system, sans-serif';
    ctx.fillText(v.name, cardX + 24, cardY + 46);

    ctx.fillStyle = '#f59e0b';
    ctx.font = '14px system-ui, -apple-system, sans-serif';
    ctx.fillText(`${v.region} · ${ui.explore.volcanoes.types[v.volcanoType]}`, cardX + 24, cardY + 70);

    const rows = [
      ['Ketinggian Puncak', `+${v.elevationM.toLocaleString('id-ID')} m dpl`],
      ['Indeks Eksplosivitas', v.veiMax !== null ? `VEI ${v.veiMax} (${v.notableEruptionYear})` : v.notableEruptionYear],
      ['Sumber Magma', v.hasMantlePlume ? 'Mantle Plume D″ (~2.891 km)' : `Zona Subduksi (~${v.magmaDepthKm} km)`],
      ['Komposisi', v.magmaComposition],
    ];

    let rowY = cardY + 110;
    ctx.font = '14px system-ui, -apple-system, sans-serif';
    rows.forEach(([label, val]) => {
      ctx.fillStyle = '#94a3b8';
      ctx.fillText(label, cardX + 24, rowY);
      ctx.fillStyle = '#f1f5f9';
      ctx.fillText(val.slice(0, 32), cardX + 205, rowY);
      rowY += 32;
    });
  }

  // 6. Watermark Footer
  const dateStr = new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
  ctx.fillStyle = '#64748b';
  ctx.font = '13px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`Diekspor pada ${dateStr} · BumiLapis 3D Geoscience Hub`, width - 50, height - 30);

  // 7. Trigger download
  return new Promise((resolve) => {
    offscreen.toBlob((blob) => {
      if (!blob) {
        resolve(false);
        return;
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const filename = opts.layer
        ? `BumiLapis3D-${opts.layer.id}-${Date.now()}.png`
        : `BumiLapis3D-globe-${Date.now()}.png`;
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      resolve(true);
    }, 'image/png');
  });
}
