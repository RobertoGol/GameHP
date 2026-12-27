import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { MeshFactory } from '../src/graphics/MeshFactory.js';
import { WorldState } from '../src/world/WorldState.js';
import { MapGenerator } from '../src/world/MapGenerator.js';

// Минимальный стаб WebGL: MeshFactory touching только create/bind/bufferData.
function fakeGl() {
  return {
    ARRAY_BUFFER: 1,
    STATIC_DRAW: 2,
    createBuffer: () => ({}),
    bindBuffer: () => {},
    bufferData: () => {}
  };
}

describe('MeshFactory: procedural geometry', () => {
  it('box = 36 вершин, конус и цилиндр кратны трём и непусты', () => {
    const gl = fakeGl();
    assert.equal(MeshFactory.createBox(gl).count, 36);

    const cone = MeshFactory.createCone(gl, 9);
    assert.equal(cone.count, 9 * 6);
    assert.equal(cone.count % 3, 0);

    const cylinder = MeshFactory.createCylinder(gl, 9);
    assert.equal(cylinder.count, 9 * 9);
    assert.equal(cylinder.count % 3, 0);

    const sphere = MeshFactory.createSphere(gl);
    assert.ok(sphere.count > 100 && sphere.count % 3 === 0);

    const prism = MeshFactory.createPrism(gl);
    assert.equal(prism.count, 24);
  });
});

describe('MapGenerator: Appalachian decor (all procedural, no external assets)', () => {
  it('генерирует сосны, сухостой, ЛЭП, машины, знак, горы и траву', () => {
    const world = new WorldState();
    MapGenerator.populate(world);

    const kinds = new Set(world.decorations.map((d) => d.kind));
    for (const kind of ['rock', 'grass', 'pine', 'dead-tree', 'powerline', 'car', 'sign', 'mountain', 'autumn-tree', 'fence', 'cliff', 'mountain-far']) {
      assert.ok(kinds.has(kind), `missing decor kind: ${kind}`);
    }

    const count = (kind) => world.decorations.filter((d) => d.kind === kind).length;
    assert.ok(count('pine') >= 30, `pine parts: ${count('pine')}`);
    assert.ok(count('mountain') >= 8);
    assert.ok(count('car') >= 16);
    assert.ok(world.ruins.length >= 10);
    assert.ok(count('autumn-tree') >= 20, `autumn parts: ${count('autumn-tree')}`);
    assert.ok(count('fence') >= 40, `fence parts: ${count('fence')}`);
    assert.ok(count('mountain-far') >= 8);
    assert.ok(world.decorations.some((d) => d.mesh === 'prism'), 'pitched roofs use prism mesh');

    // Весь декор — примитивы без текстур.
    for (const part of world.decorations) {
      assert.ok(['box', 'cone', 'cylinder', 'sphere', 'prism'].includes(part.mesh), `unexpected mesh ${part.mesh}`);
      assert.ok(Math.hypot(part.pos.x, part.pos.z) < 90);
    }
  });

  it('декор не перекрывает спавн и точки взаимодействия', () => {
    const world = new WorldState();
    MapGenerator.populate(world);
    const pois = [...world.workbenches, ...world.terminals];
    for (const part of world.decorations) {
      assert.ok(Math.hypot(part.pos.x, part.pos.z - 8) > 3, `decor at spawn: ${part.kind}`);
      for (const poi of pois) {
        assert.ok(Math.hypot(part.pos.x - poi.x, part.pos.z - poi.z) > 1.8, `decor ${part.kind} overlaps ${poi.id}`);
      }
    }
  });
});
