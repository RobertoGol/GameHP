import { Mat4 } from '../math/Mat4.js';
import { MeshFactory } from './MeshFactory.js';
import { FalloutPropFactory } from './FalloutPropFactory.js';

export class SceneRenderer {
  constructor(webglCtx, shaderProgram, camera) {
    this.ctx = webglCtx;
    this.gl = webglCtx.gl;
    this.shader = shaderProgram;
    this.camera = camera;
    this.meshes = {
      box: MeshFactory.createBox(this.gl),
      sphere: MeshFactory.createSphere(this.gl)
    };
  }

  render(worldState, input, timeSec) {
    const aspect = this.ctx.resizeIfNeeded();
    this.ctx.clear(0.11, 0.14, 0.11);
    this.shader.use();

    const proj = Mat4.perspective(Math.PI / 3, aspect, 0.1, 140);
    const view = this.camera.updateAndGetMatrix(worldState.localPlayer, input.yaw, input.pitch);

    this.gl.uniformMatrix4fv(this.shader.getUniform('u_proj'), false, proj);
    this.gl.uniformMatrix4fv(this.shader.getUniform('u_view'), false, view);
    this.gl.uniform3fv(this.shader.getUniform('u_camPos'), [this.camera.eye.x, this.camera.eye.y, this.camera.eye.z]);
    this.gl.uniform1f(this.shader.getUniform('u_time'), timeSec);

    // 1. Земля Пустоши
    this.#drawPart({ mesh: 'box', pos: { x: 0, y: -0.1, z: 0 }, scale: { x: 120, y: 0.2, z: 120 }, color: [0.2, 0.2, 0.15], type: 1 });

    // 2. Верстаки и 3D-терминалы Vault-Overflow
    for (const wb of worldState.workbenches) {
      FalloutPropFactory.getWorkbenchParts(wb).forEach(p => this.#drawPart(p));
    }
    for (const tm of worldState.terminals) {
      FalloutPropFactory.getTerminalParts(tm).forEach(p => this.#drawPart(p));
    }

    // 3. Персонаж игрока и враги
    FalloutPropFactory.getDwellerParts(worldState.localPlayer).forEach(p => this.#drawPart(p));
    for (const en of worldState.enemies) {
      if (en.hp > 0) {
        this.#drawPart({ mesh: 'box', pos: en, rotY: timeSec, scale: { x: 1.4, y: 1.8, z: 1.4 }, color: [0.8, 0.2, 0.15], type: 0 });
      }
    }

    // 4. Энергетический гекс-щит (рисуется последним с прозрачностью)
    if (worldState.localPlayer.shieldActive) {
      this.#drawPart({ mesh: 'sphere', pos: { x: worldState.localPlayer.x, y: 1.1, z: worldState.localPlayer.z }, rotY: timeSec, scale: { x: 2.1, y: 2.1, z: 2.1 }, color: [0.2, 0.85, 1.0], type: 3 });
    }
  }

  #drawPart(part) {
    const mesh = this.meshes[part.mesh];
    const aPos = this.shader.getAttrib('a_pos');
    const aNorm = this.shader.getAttrib('a_norm');

    this.gl.bindBuffer(this.gl.ARRAY_BUFFER, mesh.vBuf);
    this.gl.enableVertexAttribArray(aPos);
    this.gl.vertexAttribPointer(aPos, 3, this.gl.FLOAT, false, 0, 0);

    this.gl.bindBuffer(this.gl.ARRAY_BUFFER, mesh.nBuf);
    this.gl.enableVertexAttribArray(aNorm);
    this.gl.vertexAttribPointer(aNorm, 3, this.gl.FLOAT, false, 0, 0);

    const model = Mat4.transform(part.pos, part.rotY || 0, part.scale);
    this.gl.uniformMatrix4fv(this.shader.getUniform('u_model'), false, model);
    this.gl.uniform3fv(this.shader.getUniform('u_color'), part.color);
    this.gl.uniform1i(this.shader.getUniform('u_type'), part.type || 0);
    this.gl.drawArrays(this.gl.TRIANGLES, 0, mesh.count);
  }
}

