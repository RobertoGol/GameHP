export class FalloutPropFactory {
  static getWorkbenchParts(pos) {
    return [
      { mesh: 'box', pos: { x: pos.x, y: 0.45, z: pos.z }, scale: { x: 2.2, y: 0.9, z: 1.0 }, color: [0.85, 0.58, 0.08], type: 0 },
      { mesh: 'box', pos: { x: pos.x, y: 1.25, z: pos.z - 0.4 }, scale: { x: 2.1, y: 0.7, z: 0.12 }, color: [0.22, 0.25, 0.23], type: 0 }
    ];
  }

  static getTerminalParts(pos) {
    return [
      { mesh: 'box', pos: { x: pos.x, y: 1.1, z: pos.z }, scale: { x: 1.1, y: 2.2, z: 0.85 }, color: [0.16, 0.22, 0.18], type: 0 },
      { mesh: 'box', pos: { x: pos.x, y: 1.45, z: pos.z + 0.44 }, scale: { x: 0.85, y: 0.75, z: 0.05 }, color: [0.22, 1.0, 0.08], type: 2 }
    ];
  }

  static getDwellerParts(player) {
    return [
      { mesh: 'box', pos: { x: player.x, y: 0.95, z: player.z }, rotY: player.yaw, scale: { x: 0.75, y: 1.3, z: 0.45 }, color: [0.12, 0.35, 0.75], type: 0 },
      { mesh: 'box', pos: { x: player.x, y: 0.95, z: player.z }, rotY: player.yaw, scale: { x: 0.78, y: 0.18, z: 0.48 }, color: [0.95, 0.78, 0.12], type: 0 },
      { mesh: 'box', pos: { x: player.x, y: 1.85, z: player.z }, rotY: player.yaw, scale: { x: 0.46, y: 0.46, z: 0.46 }, color: [0.88, 0.72, 0.58], type: 0 }
    ];
  }
}

