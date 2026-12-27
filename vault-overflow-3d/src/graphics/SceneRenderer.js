import { Mat4 } from '../math/Mat4.js';
import { MeshFactory } from './MeshFactory.js';
import { FalloutPropFactory } from './FalloutPropFactory.js';
import { CanvasTextureFactory } from './CanvasTextureFactory.js';
import { ShaderProgram } from './ShaderProgram.js';
import { getItem, adsFovFor } from '../../shared/ItemCatalog.js';

const TEXTURED_VS = `
attribute vec3 a_pos; attribute vec2 a_uv;
uniform mat4 u_proj, u_view, u_model;
varying vec2 v_uv; varying vec3 v_worldPos;
void main() {
  vec4 wp = u_model * vec4(a_pos, 1.0);
  v_worldPos = wp.xyz; v_uv = a_uv;
  gl_Position = u_proj * u_view * wp;
}`;
const TEXTURED_FS = `
precision mediump float;
varying vec2 v_uv; varying vec3 v_worldPos;
uniform sampler2D u_tex;
uniform vec3 u_camPos;
void main() {
  vec4 c = texture2D(u_tex, v_uv);
  float fog = clamp(1.0 - exp(-length(u_camPos - v_worldPos) * 0.011), 0.0, 0.62);
  gl_FragColor = vec4(mix(c.rgb, vec3(0.62, 0.55, 0.42), fog), 1.0);
}`;

// Лёгкий WebGL-рендер: общая геометрия куба/сферы, закэшированные uniform/attrib-локации,
// без аллокаций в горячем цикле отрисовки статичных объектов (части кэшируются по сущности).
const LOOT_COLORS = {
  copper: [0.95, 0.55, 0.15],
  steel: [0.65, 0.68, 0.7],
  circuits: [0.2, 0.85, 1],
  nuclear: [0.45, 1, 0.25]
};
const REMOTE_SUIT = [0.35, 0.32, 0.55];

// Куда падает пятно фонаря: луч от лампы до земли (или до предела дальности).
// Чистая функция — покрыта тестами, рендерер только рисует результат.
export function lanternSpot(origin, dir, maxRange = 30) {
  const len = Math.hypot(dir.x, dir.y, dir.z) || 1;
  const n = { x: dir.x / len, y: dir.y / len, z: dir.z / len };
  let t = maxRange;
  if (n.y < -0.02) t = Math.min(maxRange, origin.y / -n.y);
  return {
    x: origin.x + n.x * t,
    y: 0.06,
    z: origin.z + n.z * t,
    dist: t,
    radius: Math.min(3.2, 0.9 + t * 0.07)
  };
}

export class SceneRenderer {
  constructor(webglCtx, shaderProgram, camera) {
    this.ctx = webglCtx;
    this.gl = webglCtx.gl;
    this.shader = shaderProgram;
    this.camera = camera;
    this.meshes = {
      box: MeshFactory.createBox(this.gl),
      sphere: MeshFactory.createSphere(this.gl),
      cone: MeshFactory.createCone(this.gl),
      cylinder: MeshFactory.createCylinder(this.gl),
      prism: MeshFactory.createPrism(this.gl)
    };
    this._u = {
      proj: shaderProgram.getUniform('u_proj'),
      view: shaderProgram.getUniform('u_view'),
      model: shaderProgram.getUniform('u_model'),
      color: shaderProgram.getUniform('u_color'),
      camPos: shaderProgram.getUniform('u_camPos'),
      type: shaderProgram.getUniform('u_type'),
      time: shaderProgram.getUniform('u_time'),
      fogScale: shaderProgram.getUniform('u_fogScale')
    };
    this._fov = Math.PI / 3; // текущий FOV (плавно едет к ADS-зуму оружия)
    this._aPos = shaderProgram.getAttrib('a_pos');
    this._aNorm = shaderProgram.getAttrib('a_norm');
    this._staticParts = new WeakMap();

    // Текстурированные таблички: отдельная программа + Canvas-текстуры (код, без внешних файлов).
    this.quad = MeshFactory.createQuad(this.gl);
    this.texturedShader = null;
    this.textures = {};
    this._t = null;
    if (typeof document !== 'undefined') {
      try {
        this.texturedShader = new ShaderProgram(this.gl, TEXTURED_VS, TEXTURED_FS);
        this.textures = CanvasTextureFactory.createSignTextures(this.gl);
        this._t = {
          proj: this.texturedShader.getUniform('u_proj'),
          view: this.texturedShader.getUniform('u_view'),
          model: this.texturedShader.getUniform('u_model'),
          tex: this.texturedShader.getUniform('u_tex'),
          camPos: this.texturedShader.getUniform('u_camPos'),
          aPos: this.texturedShader.getAttrib('a_pos'),
          aUv: this.texturedShader.getAttrib('a_uv')
        };
      } catch (err) {
        console.warn('Текстурированные таблички недоступны:', err);
        this.texturedShader = null;
        this.textures = {};
        this._t = null;
      }
    }
  }

  render(worldState, input, timeSec) {
    const aspect = this.ctx.resizeIfNeeded();
    if (!(aspect > 0)) return;
    this.ctx.clear(0.11, 0.14, 0.11);
    const { gl } = this;
    this.shader.use();

    // Прицеливание (ПКМ): FOV плавно уезжает к зуму оружия, камера в третьем лице
    // приближается к плечу, туман отступает вместе с зумом — дальние цели читаются.
    const aiming = Boolean(input.aiming);
    const targetFov = aiming ? adsFovFor(worldState.localPlayer.weaponId) : Math.PI / 3;
    this._fov += (targetFov - this._fov) * 0.25;
    if (Math.abs(targetFov - this._fov) < 0.001) this._fov = targetFov;
    if (this.camera.distance !== undefined && input.zoomDistance) {
      const targetDist = aiming && input.viewMode !== 'first' ? input.zoomDistance * 0.45 : input.zoomDistance;
      this.camera.distance += (targetDist - this.camera.distance) * 0.25;
    }
    if (this._u.fogScale) {
      gl.uniform1f(this._u.fogScale, 0.3 + 0.7 * (this._fov / (Math.PI / 3)));
    }

    const proj = Mat4.perspective(this._fov, aspect, 0.1, 260);
    const view = this.camera.updateAndGetMatrix(worldState.localPlayer, input.yaw, input.pitch, input.viewMode);

    gl.uniformMatrix4fv(this._u.proj, false, proj);
    gl.uniformMatrix4fv(this._u.view, false, view);
    gl.uniform3f(this._u.camPos, this.camera.eye.x, this.camera.eye.y, this.camera.eye.z);
    gl.uniform1f(this._u.time, timeSec);

    // 0. Небо: сфера, центрированная на игроке (бесконечный горизонт без клиппинга по far).
    this.#drawPart({
      mesh: 'sphere',
      pos: { x: worldState.localPlayer.x, y: 16, z: worldState.localPlayer.z },
      scale: { x: 230, y: 230, z: 230 },
      color: [0.3, 0.44, 0.58],
      type: 4
    });

    // 1. Земля Пустоши
    this.#drawPart({ mesh: 'box', pos: { x: 0, y: -0.1, z: 0 }, scale: { x: 120, y: 0.2, z: 120 }, color: [0.26, 0.32, 0.17], type: 1 });

    // 2. Статичный мир: руины, декорации, верстаки, терминалы, постройки C.A.M.P.
    for (const part of worldState.ruins || []) this.#drawPart(part);
    for (const part of worldState.decorations || []) this.#drawPart(part);
    for (const sign of worldState.signs || []) this.#drawSign(sign, proj, view);
    for (const wb of worldState.workbenches || []) {
      this.#cachedParts(wb, () => FalloutPropFactory.getWorkbenchParts(wb)).forEach((p) => this.#drawPart(p));
    }
    for (const tm of worldState.terminals || []) {
      this.#cachedParts(tm, () => FalloutPropFactory.getTerminalParts(tm)).forEach((p) => this.#drawPart(p));
    }
    for (const obj of worldState.campObjects || []) {
      this.#drawCampObject(obj);
    }

    // 3. Лут: вращающиеся светящиеся куски скрапа
    for (const node of worldState.lootNodes || []) {
      if (node.collected) continue;
      this.#drawPart({
        mesh: 'box',
        pos: { x: node.x, y: 0.55 + Math.sin(timeSec * 2 + node.x) * 0.08, z: node.z },
        rotY: timeSec * 1.4 + node.z,
        scale: { x: 0.42, y: 0.42, z: 0.42 },
        color: LOOT_COLORS[node.scrapType] || [1, 0.8, 0.3],
        type: 2
      });
    }

    // 4. Персонажи: локальный и удалённые игроки (тело + оружие + броня), NPC, враги (лицом к игроку).
    // От первого лица своё тело не рисуем: оружие — от камеры (yaw камеры, чуть выше и с покачиванием).
    const lp = worldState.localPlayer;
    const firstPerson = input.viewMode === 'first';
    if (!firstPerson) {
      FalloutPropFactory.getDwellerParts(lp).forEach((p) => this.#drawPart(p));
      FalloutPropFactory.getArmorParts(lp).forEach((p) => this.#drawPart(p));
      FalloutPropFactory.getWeaponParts(lp).forEach((p) => this.#drawPart(p));
    } else {
      const fpPlayer = { ...lp, yaw: input.yaw };
      const bob = Math.sin(timeSec * 7) * 0.008;
      FalloutPropFactory.getWeaponParts(fpPlayer)
        .map((p) => ({ ...p, pos: { ...p.pos, y: p.pos.y + 0.32 + bob } }))
        .forEach((p) => this.#drawPart(p));
    }
    if (input.lantern) {
      const yaw = input.yaw;
      const pitch = input.pitch ?? 0.35;
      const a = firstPerson
        ? Math.max(-0.9, Math.min(0.9, (pitch - 0.35) * 0.9))
        : (pitch - 0.35) * 0.12;
      const dir = {
        x: -Math.sin(yaw) * Math.cos(a),
        y: -Math.sin(a) - (firstPerson ? 0 : 0.02),
        z: -Math.cos(yaw) * Math.cos(a)
      };
      const fx = -Math.sin(yaw);
      const fz = -Math.cos(yaw);
      const rx = Math.cos(yaw);
      const rz = -Math.sin(yaw);
      const origin = { x: lp.x + rx * 0.42 + fx * 0.35, y: lp.y + 1.5, z: lp.z + rz * 0.42 + fz * 0.35 };
      const spot = lanternSpot(origin, dir, 30);
      this.#drawPart({
        mesh: 'cylinder',
        pos: { x: spot.x, y: spot.y, z: spot.z },
        scale: { x: spot.radius * 2, y: 0.1, z: spot.radius * 2 },
        color: [1.0, 0.88, 0.55],
        type: 2
      });
      this.#drawPart({ mesh: 'sphere', pos: origin, scale: { x: 0.17, y: 0.17, z: 0.17 }, color: [1.0, 0.92, 0.6], type: 2 });
    }
    for (const rp of worldState.remotePlayers || []) {
      FalloutPropFactory.getDwellerParts(rp, REMOTE_SUIT).forEach((p) => this.#drawPart(p));
      FalloutPropFactory.getArmorParts(rp).forEach((p) => this.#drawPart(p));
      FalloutPropFactory.getWeaponParts(rp).forEach((p) => this.#drawPart(p));
      if (rp.lantern) {
        this.#drawPart({
          mesh: 'sphere',
          pos: { x: rp.x - Math.sin(rp.yaw) * 0.4, y: 1.25, z: rp.z - Math.cos(rp.yaw) * 0.4 },
          scale: { x: 0.17, y: 0.17, z: 0.17 },
          color: [1.0, 0.92, 0.6],
          type: 2
        });
      }
      if (rp.shieldActive) {
        this.#drawPart({
          mesh: 'sphere',
          pos: { x: rp.x, y: 1.1, z: rp.z },
          rotY: timeSec,
          scale: { x: 2.1, y: 2.1, z: 2.1 },
          color: [0.85, 0.35, 0.25],
          type: 3
        });
      }
    }
    for (const npc of worldState.npcs || []) {
      FalloutPropFactory.getNpcParts(npc, timeSec).forEach((p) => this.#drawPart(p));
    }
    for (const en of worldState.enemies || []) {
      if (en.hp <= 0) continue;
      const rotY = Math.atan2(lp.x - en.x, lp.z - en.z);
      FalloutPropFactory.getEnemyParts(en, rotY, timeSec).forEach((p) => this.#drawPart(p));
    }

    // 5. Снаряды
    for (const pr of worldState.projectiles || []) {
      this.#drawPart({
        mesh: 'sphere',
        pos: { x: pr.x, y: pr.y, z: pr.z },
        rotY: pr.yaw || 0,
        scale: { x: 0.22, y: 0.22, z: 0.9 },
        color: pr.color || [0.35, 0.8, 1],
        type: 2
      });
    }

    // 6. Энергетический гекс-щит (последним, с прозрачностью)
    if (lp.shieldActive) {
      this.#drawPart({
        mesh: 'sphere',
        pos: { x: lp.x, y: 1.1, z: lp.z },
        rotY: timeSec,
        scale: { x: 2.1, y: 2.1, z: 2.1 },
        color: [0.2, 0.85, 1.0],
        type: 3
      });
    }
  }

  // Облик поставленных объектов C.A.M.P. по itemId из каталога (заглушки под замену).
  #drawCampObject(obj) {
    const def = getItem(obj.itemId);
    const color = def?.color || [0.16, 0.22, 0.18];
    const rot = obj.rot || 0;
    const base = { x: obj.x, z: obj.z };
    const sin = Math.sin(rot);
    const cos = Math.cos(rot);
    const fwd = (d) => ({ x: base.x + sin * d, z: base.z + cos * d });
    const draw = (mesh, pos, scale, c, type = 0, rotY = rot) =>
      this.#drawPart({ mesh, pos, rotY, scale, color: c, type });

    switch (obj.itemId) {
      case 'foundation':
        draw('box', { ...base, y: 0.15 }, { x: 2.4, y: 0.3, z: 2.4 }, color);
        break;
      case 'wall_panel':
        draw('box', { ...base, y: 1.1 }, { x: 2.0, y: 2.2, z: 0.16 }, color);
        draw('box', { ...base, y: 2.24 }, { x: 2.1, y: 0.12, z: 0.24 }, [0.25, 0.27, 0.26]);
        break;
      case 'stash_box':
        draw('box', { ...base, y: 0.4 }, { x: 1.1, y: 0.8, z: 0.8 }, color);
        draw('box', { ...base, y: 0.84 }, { x: 1.16, y: 0.1, z: 0.86 }, [0.22, 1.0, 0.08], 2);
        break;
      case 'generator_01': {
        draw('box', { ...base, y: 0.55 }, { x: 1.6, y: 1.1, z: 1.0 }, color);
        draw('cylinder', { ...base, y: 1.3 }, { x: 0.55, y: 0.5, z: 0.55 }, [0.35, 0.85, 1], 2);
        draw('cylinder', { x: base.x + cos * 0.85, y: 0.8, z: base.z - sin * 0.85 }, { x: 0.16, y: 1.4, z: 0.16 }, [0.2, 0.23, 0.22]);
        break;
      }
      case 'turret_01': {
        draw('cylinder', { ...base, y: 0.5 }, { x: 0.9, y: 1.0, z: 0.9 }, [0.25, 0.28, 0.27]);
        draw('box', { ...base, y: 1.25 }, { x: 0.6, y: 0.5, z: 0.9 }, color);
        const barrelPos = fwd(0.85);
        draw('box', { ...barrelPos, y: 1.25 }, { x: 0.12, y: 0.12, z: 0.8 }, [0.2, 0.23, 0.22]);
        const eyePos = fwd(0.46);
        draw('box', { ...eyePos, y: 1.32 }, { x: 0.2, y: 0.08, z: 0.06 }, [1.0, 0.2, 0.12], 2);
        break;
      }
      case 'water_purifier': {
        draw('cylinder', { ...base, y: 0.9 }, { x: 1.4, y: 1.8, z: 1.4 }, color);
        draw('cylinder', { ...base, y: 1.86 }, { x: 1.5, y: 0.18, z: 1.5 }, [0.25, 0.28, 0.27]);
        const pipePos = fwd(0.85);
        draw('box', { ...pipePos, y: 0.5 }, { x: 0.14, y: 1.0, z: 0.14 }, [0.25, 0.28, 0.27]);
        break;
      }
      case 'bedroll':
        draw('box', { ...base, y: 0.18 }, { x: 0.9, y: 0.35, z: 1.9 }, color);
        draw('box', { ...fwd(0.8), y: 0.3 }, { x: 0.7, y: 0.22, z: 0.4 }, [0.62, 0.55, 0.42]);
        break;
      case 'watch_tower': {
        draw('box', { ...base, y: 2.2 }, { x: 0.5, y: 4.4, z: 0.5 }, color);
        draw('box', { ...base, y: 4.5 }, { x: 1.9, y: 0.2, z: 1.9 }, [0.35, 0.3, 0.22]);
        draw('prism', { ...base, y: 5.15 }, { x: 2.3, y: 1.0, z: 2.3 }, [0.5, 0.38, 0.28]);
        break;
      }
      case 'lamp_post': {
        draw('cylinder', { ...base, y: 1.5 }, { x: 0.14, y: 3.0, z: 0.14 }, color);
        draw('sphere', { ...base, y: 3.15 }, { x: 0.42, y: 0.42, z: 0.42 }, [1.0, 0.8, 0.4], 2);
        break;
      }
      case 'robco_relay_terminal': {
        draw('box', { ...base, y: 1.1 }, { x: 1.1, y: 2.2, z: 0.85 }, color);
        const screenPos = fwd(0.44);
        draw('box', { ...screenPos, y: 1.45 }, { x: 0.85, y: 0.75, z: 0.05 }, [0.22, 1.0, 0.08], 2);
        break;
      }
      default:
        draw('box', { ...base, y: 1.1 }, { x: 1.1, y: 2.2, z: 0.85 }, color);
    }
  }

  #cachedParts(entity, factory) {
    let parts = this._staticParts.get(entity);
    if (!parts) {
      parts = factory();
      this._staticParts.set(entity, parts);
    }
    return parts;
  }

  #drawPart(part) {
    const mesh = this.meshes[part.mesh];
    if (!mesh) return;
    const { gl } = this;

    gl.bindBuffer(gl.ARRAY_BUFFER, mesh.vBuf);
    gl.enableVertexAttribArray(this._aPos);
    gl.vertexAttribPointer(this._aPos, 3, gl.FLOAT, false, 0, 0);

    gl.bindBuffer(gl.ARRAY_BUFFER, mesh.nBuf);
    gl.enableVertexAttribArray(this._aNorm);
    gl.vertexAttribPointer(this._aNorm, 3, gl.FLOAT, false, 0, 0);

    const model = Mat4.transform(part.pos, part.rotY || 0, part.scale);
    gl.uniformMatrix4fv(this._u.model, false, model);
    gl.uniform3fv(this._u.color, part.color);
    gl.uniform1i(this._u.type, part.type || 0);
    gl.drawArrays(gl.TRIANGLES, 0, mesh.count);
  }

  #drawSign(sign, proj, view) {
    if (!this.texturedShader || !this._t || !this.textures[sign.texture]) return;
    const { gl } = this;
    this.texturedShader.use();
    gl.uniformMatrix4fv(this._t.proj, false, proj);
    gl.uniformMatrix4fv(this._t.view, false, view);
    gl.uniformMatrix4fv(this._t.model, false, Mat4.transform(sign.pos, sign.rotY || 0, sign.scale));
    if (this._t.camPos) gl.uniform3f(this._t.camPos, this.camera.eye.x, this.camera.eye.y, this.camera.eye.z);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.textures[sign.texture]);
    gl.uniform1i(this._t.tex, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.quad.vBuf);
    gl.enableVertexAttribArray(this._t.aPos);
    gl.vertexAttribPointer(this._t.aPos, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.quad.uvBuf);
    gl.enableVertexAttribArray(this._t.aUv);
    gl.vertexAttribPointer(this._t.aUv, 2, gl.FLOAT, false, 0, 0);
    gl.drawArrays(gl.TRIANGLES, 0, this.quad.count);
    this.shader.use();
    gl.uniformMatrix4fv(this._u.proj, false, proj);
    gl.uniformMatrix4fv(this._u.view, false, view);
  }
}
