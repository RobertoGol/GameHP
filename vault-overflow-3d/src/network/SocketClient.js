// WebSocket-транспорт с перебором кандидатов адреса и автопереподключением.
// Кандидаты: same-origin /ws (nginx в Docker) или прямой :8080 (локальная разработка).
export class SocketClient {
  constructor(url, eventBus) {
    this.urls = Array.isArray(url) ? [...url] : [url];
    this.bus = eventBus;
    this.ws = null;
    this.connected = false;
    this._handshake = null;
    this._attempt = 0;
    this._failures = 0;
    this._closed = false;
    this._reconnectTimer = null;
  }

  connect(handshakePacket, urls) {
    if (Array.isArray(urls) && urls.length) this.urls = [...new Set(urls)];
    this._handshake = handshakePacket;
    this._closed = false;
    this._attempt = 0;
    this._failures = 0;
    this._connect();
  }

  close() {
    this._closed = true;
    clearTimeout(this._reconnectTimer);
    this._reconnectTimer = null;
    try { this.ws?.close(); } catch { /* уже закрыт */ }
    this.ws = null;
    this.connected = false;
  }

  _connect() {
    if (this._closed) return;
    const url = this.urls[Math.min(this._attempt, this.urls.length - 1)];
    let opened = false;
    let ws;
    try {
      ws = new WebSocket(url);
    } catch {
      this._scheduleReconnect();
      return;
    }
    this.ws = ws;

    ws.onopen = () => {
      opened = true;
      this._attempt = 0;
      this._failures = 0;
      this.connected = true;
      if (this._handshake) this.send(this._handshake);
      this.bus.emit('net:connected');
    };

    ws.onmessage = (event) => {
      try {
        const packet = JSON.parse(event.data);
        this.bus.emit(`net:${packet.type}`, packet);
      } catch {
        // Игнорируем битые пакеты
      }
    };

    ws.onerror = () => {
      try { ws.close(); } catch { /* noop */ }
    };

    ws.onclose = () => {
      this.connected = false;
      if (this.ws === ws) this.ws = null;
      if (!opened && this._attempt < this.urls.length - 1) {
        this._attempt += 1;
        this._connect();
        return;
      }
      this.bus.emit('net:disconnected');
      this._scheduleReconnect();
    };
  }

  _scheduleReconnect() {
    if (this._closed || this._reconnectTimer) return;
    const delay = Math.min(10000, 1000 * Math.pow(1.6, this._failures));
    this._failures += 1;
    this._reconnectTimer = setTimeout(() => {
      this._reconnectTimer = null;
      this._attempt = 0;
      this._connect();
    }, delay);
  }

  send(payload) {
    if (this.connected && this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(payload));
    }
  }
}
