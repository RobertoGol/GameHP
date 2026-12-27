// Компасная полоса внизу экрана (как в референсах): стороны света по курсу камеры
// и метки-диаманты — враги красным, NPC жёлтым, верстаки зелёным.
const SPAN_RAD = Math.PI / 3; // видимый полуохват ±60°

function wrapAngle(a) {
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

// Направление в «yaw-конвенции» игры: 0 = север (-Z), дальше по часовой на экране.
function headingTo(dx, dz) {
  return Math.atan2(-dx, -dz);
}

// Ландмарки пустошей: координаты совпадают с LandmarkGenerator/world.
const LANDMARKS = [
  { x: 14, z: 18, label: 'ХИЖИНА' },
  { x: -20, z: -22, label: 'АМБАР' },
  { x: 26, z: -26, label: 'БАШНЯ' },
  { x: 30, z: 21, label: 'САМОЛЁТ' },
  { x: 11, z: 33, label: 'ЧАЙНИК' },
  { x: -10.5, z: 20.5, label: 'CAMP' },
  { x: 20, z: -16, label: 'РУИНЫ' },
  { x: -20, z: 15, label: 'РУИНЫ' },
  { x: 0, z: 0, label: 'ТЕРМИНАЛ' }
];

const CARDINALS = [
  [0, 'N'],
  [Math.PI / 2, 'W'],
  [Math.PI, 'S'],
  [-Math.PI / 2, 'E']
];

export class CompassView {
  constructor(worldState, inputManager) {
    this.world = worldState;
    this.input = inputManager;
    this.canvas = document.getElementById('compass');
    this.ctx = this.canvas?.getContext('2d') || null;
  }

  update() {
    if (!this.ctx) return;
    const { ctx, canvas } = this;
    const W = canvas.width;
    const H = canvas.height;
    const cx = W / 2;
    const pxPerRad = (W / 2) / SPAN_RAD;
    const yaw = this.input.yaw || 0;
    const p = this.world.localPlayer;

    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(8, 12, 6, 0.55)';
    ctx.fillRect(0, 0, W, H);

    // Деления каждые 15°
    ctx.strokeStyle = 'rgba(220, 240, 200, 0.7)';
    ctx.fillStyle = 'rgba(220, 240, 200, 0.8)';
    ctx.font = '11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    for (let deg = 0; deg < 360; deg += 15) {
      const worldHeading = (deg * Math.PI) / 180;
      const rel = wrapAngle(worldHeading - yaw);
      if (Math.abs(rel) > SPAN_RAD) continue;
      const x = cx + rel * pxPerRad;
      const major = deg % 45 === 0;
      ctx.beginPath();
      ctx.moveTo(x, H - 2);
      ctx.lineTo(x, H - (major ? 12 : 7));
      ctx.stroke();
    }

    // Стороны света
    ctx.font = 'bold 13px system-ui, sans-serif';
    for (const [heading, label] of CARDINALS) {
      const rel = wrapAngle(heading - yaw);
      if (Math.abs(rel) > SPAN_RAD) continue;
      const x = cx + rel * pxPerRad;
      ctx.fillStyle = heading === 0 ? '#ffb84d' : '#eef5a8';
      ctx.fillText(label, x, 15);
    }

    const marker = (target, color, y) => {
      if (target.hp !== undefined && target.hp <= 0) return;
      const rel = wrapAngle(headingTo(target.x - p.x, target.z - p.z) - yaw);
      if (Math.abs(rel) > SPAN_RAD) return;
      const x = cx + rel * pxPerRad;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(x, y - 5);
      ctx.lineTo(x + 5, y);
      ctx.lineTo(x, y + 5);
      ctx.lineTo(x - 5, y);
      ctx.closePath();
      ctx.fill();
    };
    for (const en of this.world.enemies || []) marker(en, '#ff5545', 24);
    for (const npc of this.world.npcs || []) marker(npc, '#ffd94d', 24);
    for (const wb of this.world.workbenches || []) marker(wb, '#46ff82', 24);

    // Ландмарки: янтарный ромб + подпись сверху (пропускаем подписи вплотную друг к другу).
    const drawnLabels = [];
    ctx.font = '8px system-ui, sans-serif';
    for (const lm of LANDMARKS) {
      const rel = wrapAngle(headingTo(lm.x - p.x, lm.z - p.z) - yaw);
      if (Math.abs(rel) > SPAN_RAD) continue;
      const x = cx + rel * pxPerRad;
      ctx.fillStyle = '#ffb84d';
      ctx.beginPath();
      ctx.moveTo(x, 19);
      ctx.lineTo(x + 4, 24);
      ctx.lineTo(x, 29);
      ctx.lineTo(x - 4, 24);
      ctx.closePath();
      ctx.fill();
      if (drawnLabels.every((lx) => Math.abs(lx - x) > 34)) {
        drawnLabels.push(x);
        ctx.fillStyle = 'rgba(255, 217, 77, 0.9)';
        ctx.fillText(lm.label, x, 12);
      }
    }

    // Активное событие: пурпурный ромб EVENT (мигает), точку ставит main.js из снапшота.
    if (this.world.eventPoint) {
      const ep = this.world.eventPoint;
      const rel = wrapAngle(headingTo(ep.x - p.x, ep.z - p.z) - yaw);
      if (Math.abs(rel) <= SPAN_RAD) {
        const x = cx + rel * pxPerRad;
        const blink = Math.floor(Date.now() / 400) % 2 === 0;
        ctx.fillStyle = blink ? '#ff4dd8' : '#b832a8';
        ctx.beginPath();
        ctx.moveTo(x, 18);
        ctx.lineTo(x + 5, 24);
        ctx.lineTo(x, 30);
        ctx.lineTo(x - 5, 24);
        ctx.closePath();
        ctx.fill();
        if (drawnLabels.every((lx) => Math.abs(lx - x) > 30)) {
          ctx.font = 'bold 8px system-ui, sans-serif';
          ctx.fillStyle = '#ff8ae8';
          ctx.fillText('EVENT', x, 11);
        }
      }
    }

    // Центральная метка курса
    ctx.fillStyle = '#ffb84d';
    ctx.beginPath();
    ctx.moveTo(cx - 6, 0);
    ctx.lineTo(cx + 6, 0);
    ctx.lineTo(cx, 8);
    ctx.closePath();
    ctx.fill();
  }
}
