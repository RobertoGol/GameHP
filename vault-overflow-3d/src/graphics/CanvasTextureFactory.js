// Процедурные текстуры: рисуются на Canvas 2D в рантайме, внешних картинок нет.
// Ржавчина, потёки, выцветание и трещины — детерминированный LCG-шум поверх базовых цветов.

function makeRand(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    return s / 0x7fffffff;
  };
}

function rustOverlay(ctx, w, h, rand, spots = 90, streaks = 26) {
  for (let i = 0; i < spots; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const r = 4 + rand() * 26;
    ctx.fillStyle = `rgba(${90 + rand() * 60},${48 + rand() * 30},${24 + rand() * 16},${0.05 + rand() * 0.16})`;
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * (0.4 + rand() * 0.7), rand() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let i = 0; i < streaks; i++) {
    const x = rand() * w;
    const y0 = rand() * h * 0.5;
    const len = 20 + rand() * 90;
    ctx.strokeStyle = `rgba(70,42,22,${0.08 + rand() * 0.2})`;
    ctx.lineWidth = 1 + rand() * 2.5;
    ctx.beginPath();
    ctx.moveTo(x, y0);
    ctx.lineTo(x + (rand() - 0.5) * 4, y0 + len);
    ctx.stroke();
  }
  // Тёмные края — эффект выцветшей старой бумаги/металла
  const grad = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.max(w, h) * 0.72);
  grad.addColorStop(0, 'rgba(0,0,0,0)');
  grad.addColorStop(1, 'rgba(20,14,8,0.34)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
}

function drawHighway(ctx, w, h) {
  const rand = makeRand(101);
  ctx.fillStyle = '#1e4d33';
  ctx.fillRect(0, 0, w, h);
  const sheen = ctx.createLinearGradient(0, 0, 0, h);
  sheen.addColorStop(0, 'rgba(255,255,255,0.10)');
  sheen.addColorStop(1, 'rgba(0,0,0,0.18)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = '#e8e4d4';
  ctx.lineWidth = 7;
  ctx.strokeRect(14, 14, w - 28, h - 28);

  ctx.fillStyle = '#e8e4d4';
  ctx.textAlign = 'center';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText('WEST RIDGE HWY', w / 2, 62);
  ctx.font = 'bold 104px Georgia, serif';
  ctx.fillText('101', w / 2, 168);
  // Стрелка маршрута
  ctx.fillRect(w / 2 - 70, 196, 110, 12);
  ctx.beginPath();
  ctx.moveTo(w / 2 + 76, 202);
  ctx.lineTo(w / 2 + 44, 182);
  ctx.lineTo(w / 2 + 44, 222);
  ctx.closePath();
  ctx.fill();

  rustOverlay(ctx, w, h, rand, 70, 30);
}

function hazardBand(ctx, w, y, bandH) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, y, w, bandH);
  ctx.clip();
  ctx.fillStyle = '#151310';
  ctx.fillRect(0, y, w, bandH);
  ctx.fillStyle = '#e5a812';
  for (let x = -bandH; x < w + bandH; x += bandH * 1.4) {
    ctx.beginPath();
    ctx.moveTo(x, y + bandH);
    ctx.lineTo(x + bandH * 0.7, y + bandH);
    ctx.lineTo(x + bandH * 1.7, y);
    ctx.lineTo(x + bandH, y);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawMinePoster(ctx, w, h) {
  const rand = makeRand(202);
  ctx.fillStyle = '#d9cdb2';
  ctx.fillRect(0, 0, w, h);
  hazardBand(ctx, w, 0, 34);
  hazardBand(ctx, w, h - 34, 34);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#23402a';
  ctx.font = 'bold 74px Georgia, serif';
  ctx.fillText('MINE · SIGN', w / 2, 152);
  ctx.fillStyle = '#7a3b18';
  ctx.font = 'bold 88px Georgia, serif';
  ctx.fillText('SHARE', w / 2, 246);

  // Монета-«блок»: круг с 00 (сложность PoW) и цепочка звеньев
  ctx.strokeStyle = '#23402a';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(w / 2, 400, 86, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#e5a812';
  ctx.font = 'bold 92px Georgia, serif';
  ctx.fillText('00', w / 2, 434);
  for (let i = -1; i <= 1; i++) {
    if (i === 0) continue;
    ctx.beginPath();
    ctx.arc(w / 2 + i * 155, 400, 26, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillRect(w / 2 - 129, 394, 78, 12);
  ctx.fillRect(w / 2 + 51, 394, 78, 12);

  ctx.fillStyle = '#23402a';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText('VAULT-OVERFLOW NETWORK', w / 2, 560);
  ctx.font = 'italic 23px Georgia, serif';
  ctx.fillStyle = '#5c4a30';
  ctx.fillText('anonymous code, sealed in stone', w / 2, 596);

  rustOverlay(ctx, w, h, rand, 110, 18);
}

function drawTrustPoster(ctx, w, h) {
  const rand = makeRand(303);
  // Солнечные лучи пропагандистского плаката
  const cx = w / 2;
  const cy = 300;
  ctx.fillStyle = '#b5533c';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = 'rgba(233,180,90,0.55)';
  for (let i = 0; i < 12; i++) {
    const a0 = (i / 12) * Math.PI * 2;
    const a1 = ((i + 0.5) / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(a0) * w, cy + Math.sin(a0) * w);
    ctx.lineTo(cx + Math.cos(a1) * w, cy + Math.sin(a1) * w);
    ctx.closePath();
    ctx.fill();
  }

  // Радиационный трилистник (общеупотребимый предупреждающий символ, рисуется дугами)
  ctx.fillStyle = '#211d18';
  ctx.beginPath();
  ctx.arc(cx, cy, 17, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 3; i++) {
    const start = -Math.PI / 2 + (i * Math.PI * 2) / 3 + 0.52;
    const end = -Math.PI / 2 + (i * Math.PI * 2) / 3 - 0.52 + Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, 92, start, end);
    ctx.closePath();
    ctx.fill();
  }

  ctx.textAlign = 'center';
  ctx.fillStyle = '#f3e9d2';
  ctx.font = 'bold 64px Georgia, serif';
  ctx.fillText('TRUST', w / 2, 492);
  ctx.fillText('THE CHAIN', w / 2, 564);
  ctx.font = 'italic 24px Georgia, serif';
  ctx.fillStyle = 'rgba(243,233,210,0.85)';
  ctx.fillText('every answer leaves a fingerprint', w / 2, 606);

  rustOverlay(ctx, w, h, rand, 130, 34);
}

function drawTeapotBillboard(ctx, w, h) {
  const rand = makeRand(707);
  ctx.fillStyle = '#e8dcbc';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#8a3b1c';
  ctx.lineWidth = 14;
  ctx.strokeRect(16, 16, w - 32, h - 32);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#7a2f14';
  ctx.font = 'bold 104px Georgia, serif';
  ctx.fillText('ЧАЙНАЯ «76»', w / 2, 122);
  // Силуэт чайника под надписью
  ctx.fillStyle = '#2e6b63';
  ctx.beginPath();
  ctx.ellipse(w / 2, 232, 150, 66, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(w / 2 - 132, 210);
  ctx.lineTo(w / 2 - 215, 160);
  ctx.lineTo(w / 2 - 195, 235);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#2e6b63';
  ctx.lineWidth = 20;
  ctx.beginPath();
  ctx.arc(w / 2 + 165, 232, 52, -Math.PI / 2, Math.PI / 2);
  ctx.stroke();
  ctx.fillStyle = '#8a3b1c';
  ctx.beginPath();
  ctx.ellipse(w / 2, 168, 62, 18, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.font = 'bold 40px Georgia, serif';
  ctx.fillStyle = '#5d4a26';
  ctx.fillText('ЗАЕЗЖАЙ · ОТКРЫТО 24 ЧАСА', w / 2, h - 36);
  rustOverlay(ctx, w, h, rand, 90, 45);
}

const PAINTERS = {
  highway: { w: 512, h: 256, draw: drawHighway },
  mine: { w: 512, h: 640, draw: drawMinePoster },
  trust: { w: 512, h: 640, draw: drawTrustPoster },
  teapot: { w: 1024, h: 384, draw: drawTeapotBillboard }
};

function upload(gl, name) {
  const { w, h, draw } = PAINTERS[name];
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext('2d'), w, h);

  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.generateMipmap(gl.TEXTURE_2D);
  return tex;
}

export class CanvasTextureFactory {
  static textureNames() {
    return Object.keys(PAINTERS);
  }

  static createSignTextures(gl) {
    const textures = {};
    for (const name of Object.keys(PAINTERS)) {
      textures[name] = upload(gl, name);
    }
    return textures;
  }
}
