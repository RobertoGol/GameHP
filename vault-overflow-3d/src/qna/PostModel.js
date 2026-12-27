export class PostModel {
  static sanitize(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  static createQuestion({ id, author, title, code, tags, txHash }) {
    return {
      id: id || crypto.randomUUID(),
      author: this.sanitize(author),
      title: this.sanitize(title),
      code: this.sanitize(code),
      tags: Array.isArray(tags) ? tags.map(t => this.sanitize(t.trim())).filter(Boolean) : ['general'],
      txHash: txHash || 'PENDING',
      votes: 1,
      answers: []
    };
  }

  static createAnswer({ author, text, code, txHash }) {
    return {
      author: this.sanitize(author),
      text: this.sanitize(text),
      code: code ? this.sanitize(code) : '',
      txHash: txHash || 'PENDING'
    };
  }
}
