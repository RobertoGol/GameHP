import { EventBus } from './core/EventBus.js';
import { GameLoop } from './core/GameLoop.js';
import { InputManager } from './core/InputManager.js';
import { InputSampler } from './core/InputSampler.js';
import { StorageAdapter } from './core/StorageAdapter.js';
import { SocketClient } from './network/SocketClient.js';
import { ClientPrediction } from './network/ClientPrediction.js';
import { ServerReconciliation } from './network/ServerReconciliation.js';
import { WebGLContext } from './graphics/WebGLContext.js';
import { ShaderProgram } from './graphics/ShaderProgram.js';
import { CameraThirdPerson } from './graphics/CameraThirdPerson.js';
import { SceneRenderer } from './graphics/SceneRenderer.js';
import { WorldState } from './world/WorldState.js';
import { MapGenerator } from './world/MapGenerator.js';
import { PlayerMovement } from './world/PlayerMovement.js';
import { CombatSystem } from './world/CombatSystem.js';
import { LootSystem } from './world/LootSystem.js';
import { TerminalProximity } from './world/TerminalProximity.js';
import { WorkbenchInteract } from './world/WorkbenchInteract.js';
import { KeyPairManager } from './crypto/KeyPairManager.js';
import { AnonIdentity } from './crypto/AnonIdentity.js';
import { TxSigner } from './crypto/TxSigner.js';
import { PoWMiner } from './crypto/PoWMiner.js';
import { ChainLedger } from './crypto/ChainLedger.js';
import { QnAStore } from './qna/QnAStore.js';
import { HudView } from './ui/HudView.js';
import { PipBoyModal } from './ui/PipBoyModal.js';
import { WorkbenchView } from './ui/WorkbenchView.js';
import { QnAFeedView } from './ui/QnAFeedView.js';
import { ChainView } from './ui/ChainView.js';
import { ShaderLoader } from './graphics/ShaderLoader.js';
import { VatsController } from './world/VatsController.js';
import { VatsOverlayView } from './ui/VatsOverlayView.js';

const VS_SRC = `attribute vec3 a_pos; attribute vec3 a_norm; uniform mat4 u_proj, u_view, u_model; varying vec3 v_norm, v_wp; void main(){ vec4 wp = u_model * vec4(a_pos,1.0); v_wp = wp.xyz; v_norm = mat3(u_model)*a_norm; gl_Position = u_proj*u_view*wp; }`;
const FS_SRC = `precision highp float; varying vec3 v_norm, v_wp; uniform vec3 u_color, u_camPos; uniform int u_type; uniform float u_time; void main(){ vec3 N = normalize(v_norm); vec3 L = normalize(vec3(0.5,0.9,0.4)); float d = max(dot(N,L),0.25); if(u_type==3){ float f = pow(1.0-abs(dot(N,normalize(u_camPos-v_wp))),2.0); gl_FragColor = vec4(u_color*1.3, clamp(0.2+f*0.7,0.0,0.9)); return; } gl_FragColor = vec4(u_color*d, 1.0); }`;

async function bootstrap() {
    const webgl = new WebGLContext(canvas);
    const shader = await ShaderLoader.load(
        webgl.gl,
        './assets/shaders/wasteland.vert',
        './assets/shaders/wasteland.frag'
    );

    const renderer = new SceneRenderer(webgl, shader, new CameraThirdPerson());

  // Внутри bootstrap() после создания camera и renderer:
  const camera = new CameraThirdPerson();
  const renderer = new SceneRenderer(webgl, shader, camera);
  new VatsController(world, bus);
  const vatsView = new VatsOverlayView(world, camera, input, bus);


  const bus = new EventBus();
  const canvas = document.getElementById('gl-canvas');
  const world = new WorldState();
  MapGenerator.populate(world);

  const identity = new AnonIdentity(new KeyPairManager());
  const handshake = await identity.createHandshakePacket();
  world.localPlayer.anonId = identity.anonId;

  const ledger = new ChainLedger(new StorageAdapter(), bus);
  await ledger.loadFromCache();

  const net = new SocketClient('ws://localhost:8080', bus);
  net.connect(handshake);

  const input = new InputManager(canvas, bus);
  const prediction = new ClientPrediction();
  const reconciliation = new ServerReconciliation(prediction);
  const movement = new PlayerMovement(world, input, new InputSampler(), prediction, net);
  const combat = new CombatSystem(world, net, bus);
  const loot = new LootSystem(world, bus);
  const proximity = new TerminalProximity(world, bus);
  new WorkbenchInteract(world, net, bus);

  const qnaStore = new QnAStore(new TxSigner(identity), new PoWMiner(), ledger, net, bus);
  const hud = new HudView(bus);
  hud.setIdentity(identity.anonId);
  new PipBoyModal(input, bus);
  new WorkbenchView(world, input, bus);
  new QnAFeedView(qnaStore, bus);
  new ChainView(ledger, bus);

  bus.on('net:S2C_WORLD_SNAPSHOT', (snap) => {
    const me = snap.players.find(p => p.anonId === identity.anonId);
    if (me) reconciliation.reconcile(world.localPlayer, me);
  });
  bus.on('net:S2C_BLOCK_MINED', ({ block }) => ledger.addConfirmedBlock(block));

  const renderer = new SceneRenderer(new WebGLContext(canvas), new ShaderProgram(canvas.getContext('webgl'), VS_SRC, FS_SRC), new CameraThirdPerson());

  new GameLoop(
    (dt) => { movement.update(dt); combat.update(dt); loot.update(); proximity.update(); hud.updateStats(world.localPlayer); },
    (t) => {
  renderer.render(world, input, t);
  vatsView.update(canvas);
  }.start();


bootstrap();
