export class InputSampler {
  constructor() {
    this.seq = 0;
  }

  sample(inputManager, dt) {
    this.seq += 1;
    return {
      type: 'C2S_INPUT_TICK',
      seq: this.seq,
      dt,
      yaw: inputManager.yaw,
      keys: { ...inputManager.keys }
    };
  }
}
