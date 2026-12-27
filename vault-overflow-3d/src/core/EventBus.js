// Лёгкая Pub/Sub шина: слабая связанность модулей без фреймворков.
// Ошибка одного обработчика не должна ломать игровой цикл.
export class EventBus {
  constructor() {
    this._listeners = new Map();
  }

  on(event, fn) {
    let set = this._listeners.get(event);
    if (!set) {
      set = new Set();
      this._listeners.set(event, set);
    }
    set.add(fn);
    return () => this.off(event, fn);
  }

  once(event, fn) {
    const wrap = (payload) => {
      this.off(event, wrap);
      fn(payload);
    };
    return this.on(event, wrap);
  }

  off(event, fn) {
    this._listeners.get(event)?.delete(fn);
  }

  emit(event, payload) {
    const set = this._listeners.get(event);
    if (!set?.size) return false;
    for (const fn of [...set]) {
      try {
        fn(payload);
      } catch (err) {
        console.error(`[EventBus] ${event}:`, err);
      }
    }
    return true;
  }

  clear(event) {
    if (event) this._listeners.delete(event);
    else this._listeners.clear();
  }
}
