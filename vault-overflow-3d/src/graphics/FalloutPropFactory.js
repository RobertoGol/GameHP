import { getItem } from '../../shared/ItemCatalog.js';

// Процедурные пропсы и персонажи из примитивов. Это «заглушки под замену»:
// когда появятся собственные модели, заменяются тела этих фабрик по видам оружия/брони/врагов,
// а каталог предметов (shared/ItemCatalog.js) и игровая логика не меняются.
// Углы: для персонажей с yaw форвард = (-sin yaw, -cos yaw); коробка длиной вдоль fwd
// ставится с rotY = PI - yaw (локальная +Z после поворота совпадает с fwd).
const STEEL_DARK = [0.2, 0.23, 0.22];
const WOOD = [0.42, 0.3, 0.16];
const WOOD_DARK = [0.3, 0.2, 0.11];

function fwdRight(yaw) {
  return {
    fx: -Math.sin(yaw), fz: -Math.cos(yaw),
    rx: Math.cos(yaw), rz: -Math.sin(yaw)
  };
}
function shade(color, k) {
  return [color[0] * k, color[1] * k, color[2] * k];
}

export class FalloutPropFactory {
  static getWorkbenchParts(pos) {
    const { x, z } = pos;
    return [
      { mesh: 'box', pos: { x, y: 0.95, z }, scale: { x: 2.4, y: 0.16, z: 1.1 }, color: WOOD, type: 0 },
      { mesh: 'box', pos: { x, y: 0.32, z }, scale: { x: 2.2, y: 0.1, z: 0.95 }, color: WOOD_DARK, type: 0 },
      { mesh: 'box', pos: { x: x - 1.05, y: 0.45, z: z - 0.42 }, scale: { x: 0.15, y: 0.9, z: 0.15 }, color: STEEL_DARK, type: 0 },
      { mesh: 'box', pos: { x: x + 1.05, y: 0.45, z: z - 0.42 }, scale: { x: 0.15, y: 0.9, z: 0.15 }, color: STEEL_DARK, type: 0 },
      { mesh: 'box', pos: { x: x - 1.05, y: 0.45, z: z + 0.42 }, scale: { x: 0.15, y: 0.9, z: 0.15 }, color: STEEL_DARK, type: 0 },
      { mesh: 'box', pos: { x: x + 1.05, y: 0.45, z: z + 0.42 }, scale: { x: 0.15, y: 0.9, z: 0.15 }, color: STEEL_DARK, type: 0 },
      { mesh: 'box', pos: { x: x - 0.5, y: 0.55, z: z + 0.1 }, scale: { x: 0.85, y: 0.65, z: 0.7 }, color: [0.36, 0.28, 0.16], type: 0 },
      { mesh: 'box', pos: { x, y: 1.55, z: z - 0.5 }, scale: { x: 2.3, y: 1.1, z: 0.1 }, color: STEEL_DARK, type: 0 },
      { mesh: 'box', pos: { x: x - 0.85, y: 1.6, z: z - 0.42 }, scale: { x: 0.14, y: 0.55, z: 0.06 }, color: [0.55, 0.57, 0.58], type: 0 },
      { mesh: 'box', pos: { x: x - 0.5, y: 1.68, z: z - 0.42 }, scale: { x: 0.12, y: 0.4, z: 0.06 }, color: [0.6, 0.22, 0.14], type: 0 },
      { mesh: 'box', pos: { x: x - 0.15, y: 1.6, z: z - 0.42 }, scale: { x: 0.3, y: 0.12, z: 0.06 }, color: [0.5, 0.52, 0.53], type: 0 },
      { mesh: 'box', pos: { x: x + 0.35, y: 1.62, z: z - 0.42 }, scale: { x: 0.13, y: 0.5, z: 0.06 }, color: [0.55, 0.57, 0.58], type: 0 },
      { mesh: 'box', pos: { x: x + 0.75, y: 1.55, z: z - 0.42 }, scale: { x: 0.34, y: 0.2, z: 0.06 }, color: [0.62, 0.24, 0.15], type: 0 },
      { mesh: 'box', pos: { x: x + 0.95, y: 1.12, z: z + 0.25 }, scale: { x: 0.4, y: 0.22, z: 0.4 }, color: [0.35, 0.38, 0.4], type: 0 },
      { mesh: 'box', pos: { x: x - 0.3, y: 1.1, z: z + 0.15 }, scale: { x: 1.1, y: 0.14, z: 0.3 }, color: [0.5, 0.52, 0.54], type: 0 },
      { mesh: 'box', pos: { x: x - 1.05, y: 1.35, z: z - 0.25 }, scale: { x: 0.08, y: 0.65, z: 0.08 }, color: STEEL_DARK, type: 0 },
      { mesh: 'box', pos: { x: x - 0.95, y: 1.68, z: z - 0.2 }, scale: { x: 0.34, y: 0.16, z: 0.34 }, color: [1.0, 0.72, 0.25], type: 2 },
      { mesh: 'cylinder', pos: { x: x + 0.4, y: 0.55, z: z + 1.05 }, scale: { x: 0.55, y: 0.12, z: 0.55 }, color: WOOD_DARK, type: 0 },
      { mesh: 'cylinder', pos: { x: x + 0.4, y: 0.25, z: z + 1.05 }, scale: { x: 0.14, y: 0.5, z: 0.14 }, color: STEEL_DARK, type: 0 }
    ];
  }

  static getTerminalParts(pos) {
    const { x, z } = pos;
    const rot = pos.rot || 0;
    return [
      { mesh: 'box', pos: { x, y: 0.12, z }, rotY: rot, scale: { x: 1.5, y: 0.24, z: 1.25 }, color: STEEL_DARK, type: 0 },
      { mesh: 'box', pos: { x, y: 1.15, z }, rotY: rot, scale: { x: 1.15, y: 2.05, z: 0.85 }, color: [0.16, 0.22, 0.18], type: 0 },
      { mesh: 'box', pos: { x, y: 1.5, z: z + 0.44 }, rotY: rot, scale: { x: 0.9, y: 0.8, z: 0.05 }, color: [0.22, 1.0, 0.08], type: 2 },
      { mesh: 'box', pos: { x, y: 0.92, z: z + 0.62 }, rotY: rot, scale: { x: 1.05, y: 0.08, z: 0.45 }, color: STEEL_DARK, type: 0 },
      { mesh: 'box', pos: { x: x - 0.3, y: 0.98, z: z + 0.62 }, rotY: rot, scale: { x: 0.16, y: 0.05, z: 0.16 }, color: [0.22, 1.0, 0.08], type: 2 },
      { mesh: 'box', pos: { x: x + 0.05, y: 0.98, z: z + 0.62 }, rotY: rot, scale: { x: 0.16, y: 0.05, z: 0.16 }, color: [1.0, 0.72, 0.12], type: 2 },
      { mesh: 'box', pos: { x: x + 0.38, y: 0.98, z: z + 0.62 }, rotY: rot, scale: { x: 0.16, y: 0.05, z: 0.16 }, color: [0.22, 1.0, 0.08], type: 2 },
      { mesh: 'box', pos: { x: x - 0.6, y: 1.35, z }, rotY: rot, scale: { x: 0.06, y: 0.7, z: 0.6 }, color: STEEL_DARK, type: 0 },
      { mesh: 'box', pos: { x: x + 0.6, y: 1.35, z }, rotY: rot, scale: { x: 0.06, y: 0.7, z: 0.6 }, color: STEEL_DARK, type: 0 },
      { mesh: 'cylinder', pos: { x: x + 0.35, y: 2.75, z: z - 0.15 }, scale: { x: 0.07, y: 1.15, z: 0.07 }, color: STEEL_DARK, type: 0 },
      { mesh: 'sphere', pos: { x: x + 0.35, y: 3.35, z: z - 0.15 }, scale: { x: 0.16, y: 0.16, z: 0.16 }, color: [1.0, 0.2, 0.12], type: 2 }
    ];
  }

  // Человеческое тело жителя: комбинезон (цвет — из профиля редактора персонажа),
  // рюкзак и головной убор — по тумблерам аксессуаров профиля.
  static getDwellerParts(player, suitColor) {
    const suit = player.profile?.suitColor || suitColor || [0.12, 0.35, 0.75];
    const { fx, fz, rx, rz } = fwdRight(player.yaw);
    const parts = [
      { mesh: 'box', pos: { x: player.x, y: 0.95, z: player.z }, rotY: player.yaw, scale: { x: 0.75, y: 1.3, z: 0.45 }, color: suit, type: 0 },
      { mesh: 'box', pos: { x: player.x, y: 0.95, z: player.z }, rotY: player.yaw, scale: { x: 0.78, y: 0.18, z: 0.48 }, color: [0.95, 0.78, 0.12], type: 0 },
      { mesh: 'box', pos: { x: player.x, y: 1.85, z: player.z }, rotY: player.yaw, scale: { x: 0.46, y: 0.46, z: 0.46 }, color: [0.88, 0.72, 0.58], type: 0 }
    ];
    if (player.profile?.accessories?.backpack !== false) {
      parts.push({ mesh: 'box', pos: { x: player.x - fx * 0.38, y: 1.05, z: player.z - fz * 0.38 }, rotY: player.yaw, scale: { x: 0.52, y: 0.68, z: 0.26 }, color: [0.32, 0.28, 0.2], type: 0 });
    }
    if (player.profile?.accessories?.hat) {
      parts.push({ mesh: 'cylinder', pos: { x: player.x, y: 2.1, z: player.z }, scale: { x: 0.72, y: 0.08, z: 0.72 }, color: [0.48, 0.36, 0.2], type: 0 });
      parts.push({ mesh: 'cylinder', pos: { x: player.x, y: 2.26, z: player.z }, scale: { x: 0.42, y: 0.26, z: 0.42 }, color: [0.4, 0.3, 0.17], type: 0 });
    }
    parts.push({ mesh: 'box', pos: { x: player.x + rx * 0.46 + fx * 0.12, y: 1.02, z: player.z + rz * 0.46 + fz * 0.12 }, rotY: player.yaw, scale: { x: 0.16, y: 0.14, z: 0.26 }, color: [0.22, 1.0, 0.08], type: 2 });
    return parts;
  }

  // Оружие в руках по виду из каталога (kind): винтовка/пистолет/дробовик/тяжёлое/меч.
  static getWeaponParts(player) {
    const item = getItem(player.weaponId) || getItem('plasma_rifle');
    const kind = item?.kind || 'rifle';
    const color = item?.color || [0.32, 0.33, 0.35];
    const yaw = player.yaw;
    const rotY = Math.PI - yaw;
    const { fx, fz, rx, rz } = fwdRight(yaw);
    const at = (right, fwd, y) => ({
      x: player.x + rx * (0.42 + right) + fx * fwd,
      y,
      z: player.z + rz * (0.42 + right) + fz * fwd
    });
    const parts = [];
    const part = (right, fwd, y, sx, sy, sz, c, type = 0) => {
      parts.push({ mesh: 'box', pos: at(right, fwd, y), rotY, scale: { x: sx, y: sy, z: sz }, color: c, type });
    };

    const dims = {
      rifle:   { body: [0.17, 0.23, 1.05], barrel: [0.08, 0.08, 0.65], barrelY: 0.03 },
      pistol:  { body: [0.16, 0.22, 0.5],  barrel: [0.07, 0.07, 0.32], barrelY: 0.04 },
      shotgun: { body: [0.2, 0.25, 0.95],  barrel: [0.12, 0.12, 0.6],  barrelY: 0.03 },
      heavy:   { body: [0.3, 0.3, 1.1],    barrel: [0.09, 0.09, 0.7],  barrelY: 0.05 },
      launcher:{ body: [0.32, 0.32, 1.25], barrel: [0.4, 0.4, 0.45],   barrelY: 0 },
      flamer:  { body: [0.24, 0.28, 0.85],  barrel: [0.1, 0.1, 0.45],   barrelY: 0.02 },
      melee:   { body: [0.14, 0.2, 0.32],  barrel: [0.05, 0.17, 0.75], barrelY: 0 }
    }[kind] || { body: [0.17, 0.23, 1.05], barrel: [0.08, 0.08, 0.65], barrelY: 0.03 };

    const bodyL = dims.body[2];
    part(0, 0.35, 1.18, dims.body[0], dims.body[1], bodyL, color);
    part(0, 0.35, 1.02, 0.11, 0.26, 0.13, STEEL_DARK); // рукоять
    part(0, 0.35 - bodyL / 2 - 0.18, 1.12, 0.15, 0.2, 0.35, WOOD_DARK); // приклад/рукоять сзади
    if (kind === 'heavy') {
      for (const off of [-0.11, 0, 0.11]) {
        part(off, 0.35 + bodyL / 2 + dims.barrel[2] / 2, 1.18 + dims.barrelY, dims.barrel[0], dims.barrel[1], dims.barrel[2], STEEL_DARK);
      }
    } else {
      part(0, 0.35 + bodyL / 2 + dims.barrel[2] / 2 - 0.04, 1.18 + dims.barrelY, dims.barrel[0], dims.barrel[1], dims.barrel[2], kind === 'melee' ? [0.62, 0.65, 0.68] : STEEL_DARK);
      if (kind === 'shotgun') part(0, 0.35 + bodyL / 2 - 0.1, 1.06, 0.16, 0.14, 0.4, WOOD);
      if (kind === 'launcher') part(0, 0.35 + bodyL / 2 + dims.barrel[2] + 0.08, 1.18, 0.2, 0.2, 0.2, STEEL_DARK);
      if (kind === 'flamer') {
        part(0, 0.35 + bodyL / 2 + dims.barrel[2] + 0.02, 1.2, 0.16, 0.16, 0.18, [0.65, 0.3, 0.12]); // сопло
        part(-0.16, 0.1, 1.0, 0.12, 0.34, 0.5, [0.62, 0.35, 0.16]); // топливный баллон сбоку
      }
      if (item.id === 'crossbow') {
        part(0, 0.35 + bodyL / 2 + dims.barrel[2] - 0.06, 1.2, 0.78, 0.07, 0.1, WOOD_DARK); // поперечина лука
      }
      if (item.id === 'super_sledge') {
        part(0, 0.35 + bodyL / 2 + dims.barrel[2] + 0.12, 1.18, 0.36, 0.36, 0.55, [0.45, 0.3, 0.18]); // головка кувалды
      }
    }
    // Прицел/излучатель: у энергетического оружия светится цветом выстрела
    part(0, 0.45, 1.36, 0.07, 0.1, 0.22, item.energy ? color : STEEL_DARK, item.energy ? 2 : 0);
    return parts;
  }

  // Визуальные слои брони поверх комбинезона по надетым предметам каталога.
  static getArmorParts(player) {
    const ids = player.armorIds || [];
    const { fx, fz, rx, rz } = fwdRight(player.yaw);
    const rotY = Math.PI - player.yaw;
    const parts = [];
    for (const id of ids) {
      const item = getItem(id);
      if (!item) continue;
      const c = item.color || [0.5, 0.5, 0.5];
      if (item.slot === 'power') {
        parts.push({ mesh: 'box', pos: { x: player.x, y: 1.0, z: player.z }, rotY: player.yaw, scale: { x: 1.02, y: 1.5, z: 0.68 }, color: c, type: 0 });
        parts.push({ mesh: 'sphere', pos: { x: player.x, y: 1.98, z: player.z }, scale: { x: 0.64, y: 0.64, z: 0.64 }, color: shade(c, 0.92), type: 0 });
        parts.push({ mesh: 'box', pos: { x: player.x + fx * 0.34, y: 1.98, z: player.z + fz * 0.34 }, rotY, scale: { x: 0.44, y: 0.17, z: 0.08 }, color: [1.0, 0.62, 0.16], type: 2 });
        for (const s of [-1, 1]) {
          parts.push({ mesh: 'box', pos: { x: player.x + rx * 0.64 * s, y: 1.58, z: player.z + rz * 0.64 * s }, rotY: player.yaw, scale: { x: 0.46, y: 0.42, z: 0.62 }, color: shade(c, 0.9), type: 0 });
          parts.push({ mesh: 'box', pos: { x: player.x + rx * 0.24 * s, y: 0.42, z: player.z + rz * 0.24 * s }, rotY: player.yaw, scale: { x: 0.36, y: 0.85, z: 0.44 }, color: shade(c, 0.85), type: 0 });
        }
        parts.push({ mesh: 'box', pos: { x: player.x - fx * 0.46, y: 1.18, z: player.z - fz * 0.46 }, rotY: player.yaw, scale: { x: 0.72, y: 0.95, z: 0.3 }, color: shade(c, 0.8), type: 0 });
        parts.push({ mesh: 'sphere', pos: { x: player.x - fx * 0.66, y: 1.28, z: player.z - fz * 0.66 }, scale: { x: 0.24, y: 0.24, z: 0.24 }, color: [0.35, 0.85, 1], type: 2 });
      } else if (item.slot === 'chest' && id !== 'vault_suit_76') {
        parts.push({ mesh: 'box', pos: { x: player.x, y: 0.98, z: player.z }, rotY: player.yaw, scale: { x: 0.84, y: 1.38, z: 0.54 }, color: c, type: 0 });
        parts.push({ mesh: 'box', pos: { x: player.x + fx * 0.3, y: 1.18, z: player.z + fz * 0.3 }, rotY, scale: { x: 0.58, y: 0.72, z: 0.08 }, color: shade(c, 1.25), type: 0 });
      } else if (item.slot === 'helmet') {
        parts.push({ mesh: 'sphere', pos: { x: player.x, y: 1.94, z: player.z }, scale: { x: 0.58, y: 0.58, z: 0.58 }, color: c, type: 0 });
        parts.push({ mesh: 'box', pos: { x: player.x + fx * 0.3, y: 1.92, z: player.z + fz * 0.3 }, rotY, scale: { x: 0.38, y: 0.14, z: 0.07 }, color: [0.65, 0.85, 0.95], type: 2 });
      } else if (item.slot === 'legs') {
        for (const s of [-1, 1]) {
          parts.push({ mesh: 'box', pos: { x: player.x + rx * 0.2 * s, y: 0.45, z: player.z + rz * 0.2 * s }, rotY: player.yaw, scale: { x: 0.3, y: 0.9, z: 0.36 }, color: shade(c, 0.95), type: 0 });
        }
      }
    }
    return parts;
  }

  // NPC: варианты одежды по variant из MapGenerator (settler/trader/vault).
  static getNpcParts(npc, timeSec = 0) {
    const bob = Math.sin(timeSec * 1.6 + (npc.phase || 0)) * 0.03;
    const { fx, fz, rx, rz } = fwdRight(npc.yaw);
    const skin = npc.skin || [0.8, 0.6, 0.45];
    const variants = {
      settler: { torso: [0.45, 0.38, 0.26], legs: [0.3, 0.26, 0.22], torsoH: 1.05, torsoY: 1.05 },
      trader: { torso: [0.34, 0.25, 0.17], legs: [0.26, 0.21, 0.16], torsoH: 1.3, torsoY: 0.98 },
      vault: { torso: [0.12, 0.35, 0.75], legs: [0.12, 0.35, 0.75], torsoH: 1.05, torsoY: 1.05 }
    };
    const v = variants[npc.variant] || variants.settler;
    const parts = [];
    const at = (right, fwd, y) => ({
      x: npc.x + rx * right + fx * fwd,
      y: y + bob,
      z: npc.z + rz * right + fz * fwd
    });
    for (const s of [-1, 1]) {
      const leg = at(0.17 * s, 0, 0.42);
      parts.push({ mesh: 'box', pos: leg, rotY: npc.yaw, scale: { x: 0.24, y: 0.84, z: 0.26 }, color: v.legs, type: 0 });
      const arm = at(0.43 * s, 0.05, 1.02);
      parts.push({ mesh: 'box', pos: arm, rotY: npc.yaw, scale: { x: 0.17, y: 0.8, z: 0.19 }, color: v.torso, type: 0 });
      const hand = at(0.43 * s, 0.08, 0.58);
      parts.push({ mesh: 'box', pos: hand, rotY: npc.yaw, scale: { x: 0.15, y: 0.16, z: 0.17 }, color: skin, type: 0 });
    }
    const torso = at(0, 0, v.torsoY);
    parts.push({ mesh: 'box', pos: torso, rotY: npc.yaw, scale: { x: 0.64, y: v.torsoH, z: 0.42 }, color: v.torso, type: 0 });
    const head = at(0, 0.02, 1.82);
    parts.push({ mesh: 'box', pos: head, rotY: npc.yaw, scale: { x: 0.44, y: 0.46, z: 0.44 }, color: skin, type: 0 });

    if (npc.variant === 'settler') {
      const brim = at(0, 0.02, 2.08);
      parts.push({ mesh: 'cylinder', pos: brim, scale: { x: 0.78, y: 0.07, z: 0.78 }, color: [0.62, 0.5, 0.3], type: 0 });
      const crown = at(0, 0.02, 2.24);
      parts.push({ mesh: 'cylinder', pos: crown, scale: { x: 0.44, y: 0.28, z: 0.44 }, color: [0.55, 0.44, 0.26], type: 0 });
      const apron = at(0, 0.24, 0.95);
      parts.push({ mesh: 'box', pos: apron, rotY: Math.PI - npc.yaw, scale: { x: 0.46, y: 0.75, z: 0.06 }, color: [0.25, 0.22, 0.18], type: 0 });
    } else if (npc.variant === 'trader') {
      const cap = at(0, 0.02, 2.04);
      parts.push({ mesh: 'sphere', pos: cap, scale: { x: 0.5, y: 0.3, z: 0.5 }, color: [0.4, 0.3, 0.2], type: 0 });
      const pack = at(0, -0.36, 1.08);
      parts.push({ mesh: 'box', pos: pack, rotY: npc.yaw, scale: { x: 0.55, y: 0.8, z: 0.28 }, color: [0.38, 0.3, 0.2], type: 0 });
      const roll = at(0, -0.36, 1.58);
      parts.push({ mesh: 'cylinder', pos: roll, scale: { x: 0.22, y: 0.5, z: 0.22 }, color: [0.45, 0.42, 0.3], type: 0 });
      const satchel = at(0.45, 0, 0.92);
      parts.push({ mesh: 'box', pos: satchel, rotY: npc.yaw, scale: { x: 0.16, y: 0.4, z: 0.34 }, color: [0.3, 0.22, 0.14], type: 0 });
    } else if (npc.variant === 'vault') {
      const belt = at(0, 0, 1.0);
      parts.push({ mesh: 'box', pos: belt, rotY: npc.yaw, scale: { x: 0.67, y: 0.16, z: 0.45 }, color: [0.95, 0.78, 0.12], type: 0 });
    }
    return parts;
  }

  // Враги по типам сервера (shared-совместимые id): bot/protectron/mutant/ghoul/deathclaw.
  static getEnemyParts(enemy, rotY, timeSec = 0) {
    const fx = Math.sin(rotY);
    const fz = Math.cos(rotY);
    const rx = Math.cos(rotY);
    const rz = -Math.sin(rotY);
    const boxRot = -rotY; // локальная +Z для таких коробок совпадает с fwd
    switch (enemy.type) {
      case 'protectron': {
        const parts = [
          { mesh: 'cylinder', pos: { x: enemy.x, y: enemy.y - 0.1, z: enemy.z }, scale: { x: 1.5, y: 1.8, z: 1.5 }, color: [0.62, 0.58, 0.5], type: 0 },
          { mesh: 'sphere', pos: { x: enemy.x, y: enemy.y + 0.95, z: enemy.z }, scale: { x: 1.15, y: 1.0, z: 1.15 }, color: [0.5, 0.52, 0.5], type: 0 },
          { mesh: 'cylinder', pos: { x: enemy.x, y: enemy.y - 1.05, z: enemy.z }, scale: { x: 1.2, y: 0.5, z: 1.2 }, color: STEEL_DARK, type: 0 },
          { mesh: 'box', pos: { x: enemy.x + fx * 0.62, y: enemy.y + 0.95, z: enemy.z + fz * 0.62 }, rotY: boxRot, scale: { x: 0.62, y: 0.13, z: 0.08 }, color: [1, 0.18, 0.1], type: 2 }
        ];
        for (const s of [-1, 1]) {
          parts.push({ mesh: 'cylinder', pos: { x: enemy.x + rx * 0.88 * s, y: enemy.y - 0.15, z: enemy.z + rz * 0.88 * s }, scale: { x: 0.3, y: 1.1, z: 0.3 }, color: [0.45, 0.44, 0.4], type: 0 });
        }
        return parts;
      }
      case 'mutant': {
        const parts = [];
        for (const s of [-1, 1]) {
          parts.push({ mesh: 'box', pos: { x: enemy.x + rx * 0.3 * s, y: enemy.y - 0.85, z: enemy.z + rz * 0.3 * s }, rotY, scale: { x: 0.36, y: 1.0, z: 0.42 }, color: [0.28, 0.3, 0.24], type: 0 });
          parts.push({ mesh: 'box', pos: { x: enemy.x + rx * 0.72 * s, y: enemy.y + 0.05, z: enemy.z + rz * 0.72 * s }, rotY, scale: { x: 0.34, y: 1.3, z: 0.38 }, color: [0.32, 0.42, 0.22], type: 0 });
        }
        parts.push({ mesh: 'box', pos: { x: enemy.x, y: enemy.y + 0.15, z: enemy.z }, rotY, scale: { x: 1.15, y: 1.25, z: 0.72 }, color: [0.34, 0.44, 0.23], type: 0 });
        parts.push({ mesh: 'box', pos: { x: enemy.x, y: enemy.y + 1.0, z: enemy.z }, rotY, scale: { x: 0.52, y: 0.5, z: 0.52 }, color: [0.42, 0.5, 0.28], type: 0 });
        parts.push({ mesh: 'box', pos: { x: enemy.x + fx * 0.3, y: enemy.y + 1.12, z: enemy.z + fz * 0.3 }, rotY: boxRot, scale: { x: 0.44, y: 0.12, z: 0.08 }, color: [0.3, 0.36, 0.2], type: 0 });
        parts.push({ mesh: 'box', pos: { x: enemy.x + rx * 0.72 + fx * 0.55, y: enemy.y + 0.3, z: enemy.z + rz * 0.72 + fz * 0.55 }, rotY: boxRot, scale: { x: 0.15, y: 0.15, z: 1.1 }, color: WOOD_DARK, type: 0 });
        return parts;
      }
      case 'ghoul': {
        const parts = [];
        for (const s of [-1, 1]) {
          parts.push({ mesh: 'box', pos: { x: enemy.x + rx * 0.18 * s, y: enemy.y - 0.8, z: enemy.z + rz * 0.18 * s }, rotY, scale: { x: 0.2, y: 0.95, z: 0.24 }, color: [0.45, 0.4, 0.34], type: 0 });
          parts.push({ mesh: 'box', pos: { x: enemy.x + rx * 0.42 * s + fx * 0.42, y: enemy.y + 0.05, z: enemy.z + rz * 0.42 * s + fz * 0.42 }, rotY: boxRot, scale: { x: 0.17, y: 0.17, z: 1.0 }, color: [0.6, 0.53, 0.44], type: 0 });
          parts.push({ mesh: 'box', pos: { x: enemy.x + fx * 0.66 + rx * 0.11 * s, y: enemy.y + 0.72, z: enemy.z + fz * 0.66 + rz * 0.11 * s }, rotY: boxRot, scale: { x: 0.07, y: 0.07, z: 0.06 }, color: [1.0, 0.85, 0.3], type: 2 });
        }
        parts.push({ mesh: 'box', pos: { x: enemy.x, y: enemy.y + 0.2, z: enemy.z }, rotY, scale: { x: 0.64, y: 1.05, z: 0.44 }, color: [0.5, 0.44, 0.36], type: 0 });
        parts.push({ mesh: 'box', pos: { x: enemy.x + fx * 0.42, y: enemy.y + 0.72, z: enemy.z + fz * 0.42 }, rotY, scale: { x: 0.42, y: 0.44, z: 0.42 }, color: [0.64, 0.56, 0.46], type: 0 });
        return parts;
      }
      case 'deathclaw': {
        const parts = [];
        const at = (right, fwd, y) => ({
          x: enemy.x + rx * right + fx * fwd,
          y: enemy.y + y,
          z: enemy.z + rz * right + fz * fwd
        });
        parts.push({ mesh: 'box', pos: at(0, 0, 0.1), rotY: boxRot, scale: { x: 0.98, y: 0.88, z: 1.95 }, color: [0.32, 0.3, 0.24], type: 0 });
        parts.push({ mesh: 'box', pos: at(0, 1.25, 0.28), rotY: boxRot, scale: { x: 0.56, y: 0.5, z: 0.82 }, color: [0.36, 0.33, 0.26], type: 0 });
        parts.push({ mesh: 'box', pos: at(0, 1.45, -0.02), rotY: boxRot, scale: { x: 0.42, y: 0.2, z: 0.5 }, color: [0.28, 0.26, 0.21], type: 0 });
        for (const s of [-1, 1]) {
          parts.push({ mesh: 'cone', pos: at(0.32 * s, 1.1, 0.72), scale: { x: 0.2, y: 0.55, z: 0.2 }, color: [0.75, 0.7, 0.58], type: 0 });
          parts.push({ mesh: 'box', pos: at(0.58 * s, 0.55, -0.15), rotY: boxRot, scale: { x: 0.32, y: 0.95, z: 0.38 }, color: [0.3, 0.28, 0.22], type: 0 });
          parts.push({ mesh: 'box', pos: at(0.58 * s, 0.85, -0.78), rotY: boxRot, scale: { x: 0.09, y: 0.5, z: 0.42 }, color: [0.8, 0.74, 0.6], type: 0 });
          parts.push({ mesh: 'box', pos: at(0.5 * s, -0.75, -0.45), rotY: boxRot, scale: { x: 0.38, y: 0.85, z: 0.45 }, color: [0.3, 0.28, 0.22], type: 0 });
        }
        for (let i = 0; i < 4; i++) {
          parts.push({ mesh: 'cone', pos: at(0, 0.6 - i * 0.42, 0.78), scale: { x: 0.22, y: 0.5, z: 0.22 }, color: [0.42, 0.4, 0.33], type: 0 });
        }
        const tailSegs = [[-1.25, -0.05, 0.3, 0.75], [-1.75, -0.22, 0.22, 0.55], [-2.15, -0.38, 0.14, 0.4]];
        for (const [back, drop, wdt, len] of tailSegs) {
          parts.push({ mesh: 'box', pos: at(0, back, drop), rotY: boxRot, scale: { x: wdt, y: wdt, z: len }, color: [0.3, 0.28, 0.22], type: 0 });
        }
        void timeSec;
        return parts;
      }
      default: {
        // bot (sentry): корпус, гусеницы-колёса, глаз-визор, антенна с маячком
        const parts = [
          { mesh: 'box', pos: { x: enemy.x, y: enemy.y - 0.25, z: enemy.z }, rotY, scale: { x: 1.4, y: 1.8, z: 1.4 }, color: [0.55, 0.2, 0.16], type: 0 },
          { mesh: 'box', pos: { x: enemy.x + fx * 0.72, y: enemy.y + 0.35, z: enemy.z + fz * 0.72 }, rotY, scale: { x: 0.55, y: 0.16, z: 0.08 }, color: [1, 0.15, 0.1], type: 2 },
          { mesh: 'cylinder', pos: { x: enemy.x - fx * 0.3, y: enemy.y + 1.25, z: enemy.z - fz * 0.3 }, scale: { x: 0.07, y: 0.9, z: 0.07 }, color: STEEL_DARK, type: 0 },
          { mesh: 'sphere', pos: { x: enemy.x - fx * 0.3, y: enemy.y + 1.72, z: enemy.z - fz * 0.3 }, scale: { x: 0.14, y: 0.14, z: 0.14 }, color: [1, 0.15, 0.1], type: 2 }
        ];
        for (const s of [-1, 1]) {
          parts.push({ mesh: 'cylinder', pos: { x: enemy.x + rx * 0.78 * s, y: enemy.y - 1.02, z: enemy.z + rz * 0.78 * s }, scale: { x: 0.42, y: 1.05, z: 0.42 }, color: STEEL_DARK, type: 0 });
          parts.push({ mesh: 'cylinder', pos: { x: enemy.x + rx * 0.78 * s, y: enemy.y - 1.02, z: enemy.z + rz * 0.78 * s }, scale: { x: 0.18, y: 1.12, z: 0.18 }, color: [0.45, 0.2, 0.16], type: 0 });
        }
        return parts;
      }
    }
  }
}
