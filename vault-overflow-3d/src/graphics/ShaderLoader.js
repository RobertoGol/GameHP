import { ShaderProgram } from './ShaderProgram.js';

export class ShaderLoader {
  static async load(gl, vsUrl, fsUrl) {
    const [vsRes, fsRes] = await Promise.all([fetch(vsUrl), fetch(fsUrl)]);
    if (!vsRes.ok || !fsRes.ok) {
      throw new Error(`Failed to load shaders: ${vsUrl}, ${fsUrl}`);
    }
    const [vsSource, fsSource] = await Promise.all([vsRes.text(), fsRes.text()]);
    return new ShaderProgram(gl, vsSource, fsSource);
  }
}
