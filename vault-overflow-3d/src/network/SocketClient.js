export class SocketClient {
  constructor(url, eventBus) {
    this.url = url;
    this.bus = eventBus;
    this.ws = null;
    this.connected = false;
  }

  connect(handshakePacket) {
    this.ws = new WebSocket(this.url);

    this.ws.onopen = () => {
      this.connected = true;
      this.send(handshakePacket);
      this.bus.emit('net:connected');
    };

    this.ws.onmessage = (event) => {
      try {
        const packet = JSON.parse(event.data);
        this.bus.emit(`net:${packet.type}`, packet);
      } catch {
        // Игнорируем битые пакеты
      }
    };

    this.ws.onclose = () => {
      this.connected = false;
      this.bus.emit('net:disconnected');
    };
  }

  send(payload) {
    if (this.connected && this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(payload));
    }
  }
}
