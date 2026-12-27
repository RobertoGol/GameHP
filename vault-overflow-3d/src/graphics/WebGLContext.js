export class WebGLContext {
  constructor(canvas) {
    this.canvas = canvas;
    this.gl = canvas.getContext('webgl', { antialias: true });
    if (!this.gl) throw new Error('WebGL not supported');

    this.pixelRatioCap = 1; // настройка качества: 'high' поднимет до min(DPR, 2)

    this.gl.enable(this.gl.DEPTH_TEST);
    this.gl.enable(this.gl.BLEND);
    this.gl.blendFunc(this.gl.SRC_ALPHA, this.gl.ONE_MINUS_SRC_ALPHA);
  }

  setPixelRatioCap(cap) {
    this.pixelRatioCap = Math.max(1, Number(cap) || 1);
  }

  resizeIfNeeded() {
    const cap = this.pixelRatioCap || 1;
    const width = Math.max(1, Math.floor(this.canvas.clientWidth * cap));
    const height = Math.max(1, Math.floor(this.canvas.clientHeight * cap));
    if (this.canvas.width !== width || this.canvas.height !== height) {
      this.canvas.width = width;
      this.canvas.height = height;
      this.gl.viewport(0, 0, width, height);
    }
    return width / Math.max(1, height);
  }

  clear(r = 0.08, g = 0.11, b = 0.09) {
    this.gl.clearColor(r, g, b, 1.0);
    this.gl.clear(this.gl.COLOR_BUFFER_BIT | this.gl.DEPTH_BUFFER_BIT);
  }
}

