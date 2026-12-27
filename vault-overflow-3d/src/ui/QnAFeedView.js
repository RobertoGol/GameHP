export class QnAFeedView {
  constructor(qnaStore, eventBus) {
    this.store = qnaStore;
    this.bus = eventBus;
    this.container = document.getElementById('tab-qna');

    this.bus.on('qna:updated', () => this.render());
    this.render();
  }

  #draft() {
    return {
      title: document.getElementById('inp-q-title')?.value || '',
      tags: document.getElementById('inp-q-tags')?.value || '',
      code: document.getElementById('inp-q-code')?.value || ''
    };
  }

  render() {
    // Сохраняем недописанный пост: перерендер ленты не должен стирать форму.
    const draft = this.#draft();
    this.container.innerHTML = `
      <div class="qna-layout">
        <div class="qna-feed-col">
          ${this.store.posts.map((p) => `
            <article class="q-card">
              <div class="q-meta">
                <span>👤 ${p.author}</span>
                <span class="accent-amber">⛓ ${(p.txHash || '').slice(0, 16)}...</span>
              </div>
              <div class="q-title">${p.title}</div>
              <pre class="code-snippet">${p.code}</pre>
              <div class="q-footer">
                <div>${p.tags.map((t) => `<span class="tag-badge">#${t}</span>`).join('')}</div>
                <div>
                  <button class="dock-btn" data-vote="1" data-id="${p.id}">▲ ${p.votes}</button>
                  <button class="dock-btn" data-vote="-1" data-id="${p.id}">▼</button>
                </div>
              </div>
            </article>
          `).join('')}
        </div>
        <form id="qna-post-form" class="qna-form-col">
          <b class="accent-amber">+ НОВЫЙ АНОНИМНЫЙ ВОПРОС</b>
          <input id="inp-q-title" class="qna-input" placeholder="Заголовок проблемы..." required>
          <input id="inp-q-tags" class="qna-input" placeholder="Теги (rust, webgl, security)">
          <textarea id="inp-q-code" class="qna-input" rows="9" placeholder="Вставьте код сюда..." required></textarea>
          <button type="submit" id="btn-q-submit" class="craft-execute-btn">⛏ ПОДПИСАТЬ И В БЛОКЧЕЙН</button>
        </form>
      </div>
    `;

    const titleEl = document.getElementById('inp-q-title');
    const tagsEl = document.getElementById('inp-q-tags');
    const codeEl = document.getElementById('inp-q-code');
    if (titleEl) titleEl.value = draft.title;
    if (tagsEl) tagsEl.value = draft.tags;
    if (codeEl) codeEl.value = draft.code;

    this.container.querySelectorAll('[data-vote]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.store.castVote(btn.dataset.id, Number(btn.dataset.vote)).catch(() => {});
      });
    });

    document.getElementById('qna-post-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = document.getElementById('btn-q-submit');
      if (btn) {
        btn.disabled = true;
        btn.textContent = '⏳ МАЙНИНГ POW-БЛОКА...';
      }
      try {
        await this.store.submitQuestion(titleEl.value, tagsEl.value, codeEl.value);
        titleEl.value = '';
        tagsEl.value = '';
        codeEl.value = '';
      } catch (err) {
        console.error(err);
        this.bus.emit('ui:log', `Ошибка публикации: ${err.message}`);
        this.render();
      }
    });
  }
}
