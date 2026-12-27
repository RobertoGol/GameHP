import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { MeshFactory } from '../src/graphics/MeshFactory.js';
import { FalloutPropFactory } from '../src/graphics/FalloutPropFactory.js';
import { CanvasTextureFactory } from '../src/graphics/CanvasTextureFactory.js';
import { WorldState } from '../src/world/WorldState.js';
import { MapGenerator } from '../src/world/MapGenerator.js';
import { AuthoritativeWorld } from '../server/AuthoritativeWorld.js';

function fakeGl() {
  return {
    ARRAY_BUFFER: 1,
    STATIC_DRAW: 2,
    createBuffer: () => ({}),
    bindBuffer: () => {},
    bufferData: () => {}
  };
}

describe('Procedural textures & quad (all in code, no external assets)', () => {
  it('знаки рисуются CanvasTextureFactory, квад = 6 вершин с UV', () => {
    assert.deepEqual(CanvasTextureFactory.textureNames().sort(), ['highway', 'mine', 'teapot', 'trust']);
    const quad = MeshFactory.createQuad(fakeGl());
    assert.equal(quad.count, 6);
    assert.ok(quad.vBuf && quad.uvBuf);
  });
});

describe('Detailed props', () => {
  it('верстак: ≥15 деталей, есть лампа type 2; терминал: антенна-цилиндр и сферический маячок', () => {
    const bench = FalloutPropFactory.getWorkbenchParts({ x: 0, z: 0 });
    assert.ok(bench.length >= 15, `workbench parts: ${bench.length}`);
    assert.ok(bench.some((p) => p.type === 2));

    const terminal = FalloutPropFactory.getTerminalParts({ x: 0, z: 0 });
    assert.ok(terminal.some((p) => p.mesh === 'cylinder'));
    assert.ok(terminal.some((p) => p.mesh === 'sphere' && p.type === 2));

    const dweller = FalloutPropFactory.getDwellerParts({ x: 0, y: 0, z: 0, yaw: 0 });
    assert.ok(dweller.some((p) => p.type === 2), 'dweller wrist terminal glows');

    const enemy = FalloutPropFactory.getEnemyParts({ x: 0, y: 1, z: 0 }, 0);
    assert.ok(enemy.some((p) => p.mesh === 'cylinder'));
    assert.ok(enemy.length >= 5);
  });
});

describe('Ruined buildings with interiors', () => {
  it('ступени здания: стены, мебель, руины; знаки связаны с текстурами; лут совпадает с сервером', () => {
    const world = new WorldState();
    MapGenerator.populate(world);

    const count = (kind) => world.decorations.filter((d) => d.kind === kind).length;
    assert.ok(count('building') >= 20, `building parts: ${count('building')}`);
    assert.ok(count('prop') >= 25, `interior props: ${count('prop')}`);
    assert.ok(count('rubble') >= 10);

    assert.ok(world.signs.length >= 3);
    for (const sign of world.signs) {
      assert.ok(CanvasTextureFactory.textureNames().includes(sign.texture), `texture ${sign.texture}`);
      assert.ok(sign.scale.x > 0 && sign.scale.y > 0);
    }

    // Клиентские узлы лута обязаны дословно совпадать с серверными (серверу клиент не доверяет).
    const serverWorld = new AuthoritativeWorld();
    const serverById = new Map(serverWorld.lootNodes.map((n) => [n.id, n]));
    assert.equal(world.lootNodes.length, serverWorld.lootNodes.length);
    for (const node of world.lootNodes) {
      const serverNode = serverById.get(node.id);
      assert.ok(serverNode, `server missing ${node.id}`);
      assert.equal(node.x, serverNode.x, `${node.id} x`);
      assert.equal(node.z, serverNode.z, `${node.id} z`);
      assert.equal(node.scrapType, serverNode.scrapType, `${node.id} scrapType`);
      assert.equal(node.amount, serverNode.amount, `${node.id} amount`);
    }
    assert.ok(world.lootNodes.some((n) => n.id === 'loot_6'));
    assert.ok(world.lootNodes.some((n) => n.id === 'loot_7'));
  });
});
