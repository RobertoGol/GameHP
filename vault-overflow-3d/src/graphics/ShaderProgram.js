export class ShaderProgram {
  constructor(gl, vsSource, fsSource) {
    this.gl = gl;
    this.program = this.#link(
      this.#compile(gl.VERTEX_SHADER, vsSource),
      this.#compile(gl.FRAGMENT_SHADER, fsSource)
    );
    this.uniforms = new Map();
    this.attribs = new Map();
  }

  #compile(type, src) {
    const shader = this.gl.createShader(type);
    this.gl.shaderSource(shader, src);
    this.gl.compileShader(shader);
    if (!this.gl.getShaderParameter(shader, this.gl.COMPILE_STATUS)) {
      throw new Error(this.gl.getShaderInfoLog(shader));
    }
    return shader;
  }

  #link(vs, fs) {
    const prog = this.gl.createProgram();
    this.gl.attachShader(prog, vs);
    this.gl.attachShader(prog, fs);
    this.gl.linkProgram(prog);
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

