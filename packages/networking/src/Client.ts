import type { NetworkMessage, MessageHandler, ConnectionState } from './Protocol';
import { NetworkProtocol, ConnectionStateDefault } from './Protocol';

export class NetworkClient {
  private ws: WebSocket | null = null;
  private state: ConnectionState = { ...ConnectionStateDefault };
  private handlers = new Map<string, MessageHandler[]>();

  connect(url: string): Promise<void> {
    return new Promise((resolve, reject) => {
      this.ws = new WebSocket(url);

      this.ws.onopen = () => {
        this.state.isConnected = true;
        resolve();
      };

      this.ws.onmessage = (event) => {
        const data = new Uint8Array(event.data);
        const message = NetworkProtocol.deserialize(data);
        this.emit(message.type, message);
      };

      this.ws.onclose = () => {
        this.state.isConnected = false;
      };

      this.ws.onerror = (error) => {
        reject(error);
      };
    });
  }

  send(type: string, payload: unknown): void {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return;

    const message: NetworkMessage = {
      type,
      payload,
      timestamp: Date.now(),
      clientId: this.state.clientId,
    };

    this.ws.send(NetworkProtocol.serialize(message));
  }

  on(type: string, handler: MessageHandler): void {
    if (!this.handlers.has(type)) {
      this.handlers.set(type, []);
    }
    this.handlers.get(type)!.push(handler);
  }

  private emit(type: string, message: NetworkMessage): void {
    const handlers = this.handlers.get(type);
    if (handlers) {
      for (const handler of handlers) {
        handler(message);
      }
    }
  }

  getState(): ConnectionState {
    return { ...this.state };
  }

  disconnect(): void {
    this.ws?.close();
    this.ws = null;
    this.state = { ...ConnectionStateDefault };
  }
}
