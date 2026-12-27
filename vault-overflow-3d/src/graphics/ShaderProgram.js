export class ShaderProgram {
  constructor(gl, vsSource, fsSource) {
    this.gl = gl;
    const vs = this.#compile(gl.VERTEX_SHADER, vsSource);
    const fs = this.#compile(gl.FRAGMENT_SHADER, fsSource);
    this.program = this.#link(vs, fs);
    // Шейдеры больше не нужны как отдельные объекты после линковки.
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    this.uniforms = new Map();
    this.attribs = new Map();
  }

  #compile(type, src) {
    const shader = this.gl.createShader(type);
    this.gl.shaderSource(shader, src);
    this.gl.compileShader(shader);
    if (!this.gl.getShaderParameter(shader, this.gl.COMPILE_STATUS)) {
      const log = this.gl.getShaderInfoLog(shader);
      this.gl.deleteShader(shader);
      throw new Error(log);
    }
    return shader;
  }

  #link(vs, fs) {
    const prog = this.gl.createProgram();
    this.gl.attachShader(prog, vs);
    this.gl.attachShader(prog, fs);
    this.gl.linkProgram(prog);
    if (!this.gl.getProgramParameter(prog, this.gl.LINK_STATUS)) {
      const log = this.gl.getProgramInfoLog(prog);
      this.gl.deleteProgram(prog);
      throw new Error(log);
    }
    return prog;
  }

  use() {
    this.gl.useProgram(this.program);
  }

  getUniform(name) {
    if (!this.uniforms.has(name)) {
      this.uniforms.set(name, this.gl.getUniformLocation(this.program, name));
    }
    return this.uniforms.get(name);
  }

  getAttrib(name) {
    if (!this.attribs.has(name)) {
      this.attribs.set(name, this.gl.getAttribLocation(this.program, name));
    }
    return this.attribs.get(name);
  }
}
