import { PostModel } from '../qna/PostModel.js';

// Диалог NPC (E рядом): реплики из данных NPC, кнопка «подарка» —
// сервер выдаёт предмет один раз на NPC и игрока (C2S_NPC_GIFT).
export class NpcDialogView {
  constructor(worldState, inputManager, eventBus) {
    this.world = worldState;
    this.input = inputManager;
    this.bus = eventBus;
    this.dialog = document.getElementById('npc-dialog');
    this.titleEl = document.getElementById('npc-title');
    this.bodyEl = document.getElementById('npc-body');
    this.giftBtn = document.getElementById('npc-gift-btn');
    this.currentNpc = null;
    this.lineIndex = 0;

    this.bus.on('ui:open_npc', (npc) => this.open(npc));
    this.bus.on('net:S2C_NPC_GIFT', ({ npcId, itemId }) => {
      if (npcId) this.world.npcGiftClaimed.add(npcId);
      if (this.currentNpc && this.currentNpc.id === npcId) this.render();
      this.bus.emit('ui:log', `Получено: ${itemId}`);
    });

    this.dialog.addEventListener('close', () => {
      this.input.uiBlocked = false;
      this.currentNpc = null;
    });
    document.querySelectorAll('[data-close="npc-dialog"]').forEach((btn) => {
      btn.addEventListener('click', () => this.close());
    });
    document.getElementById('npc-next-btn')?.addEventListener('click', () => {
      this.lineIndex++;
      this.render();
    });
    this.giftBtn?.addEventListener('click', () => {
      if (!this.currentNpc) return;
      this.bus.emit('npc:gift', { npcId: this.currentNpc.id });
    });
  }

  open(npc) {
    this.currentNpc = npc;
    this.lineIndex = 0;
    if (!this.dialog.open) {
      try {
        this.dialog.showModal();
      } catch {
        return;
      }
    }
    this.input.uiBlocked = true;
    this.render();
  }

  close() {
    if (this.dialog.open) this.dialog.close();
    this.input.uiBlocked = false;
  }

  render() {
    const npc = this.currentNpc;
    if (!npc) return;
    const lines = npc.dialog?.length ? npc.dialog : [`${npc.name}: …`];
    const line = lines[Math.min(this.lineIndex, lines.length - 1)];
    const claimed = this.world.npcGiftClaimed.has(npc.id);
    this.titleEl.textContent = npc.name;
    this.bodyEl.textContent = PostModel.sanitize(line);
    if (this.giftBtn) {
      this.giftBtn.disabled = claimed;
      this.giftBtn.textContent = claimed ? 'ПОДАРОК ЗАБРАН' : 'ЗАБРАТЬ ПОДАРОК (СТИМПАК)';
    }
    const nextBtn = document.getElementById('npc-next-btn');
    if (nextBtn) nextBtn.hidden = this.lineIndex >= lines.length - 1;
  }
}
