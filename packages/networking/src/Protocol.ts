export interface NetworkMessage {
  type: string;
  payload: unknown;
  timestamp: number;
  clientId?: number;
}

export interface ConnectionState {
  isConnected: boolean;
  clientId: number;
  latency: number;
}

export type MessageHandler = (message: NetworkMessage) => void;

export class NetworkProtocol {
  static serialize(message: NetworkMessage): Uint8Array {
    return new TextEncoder().encode(JSON.stringify(message));
  }

  static deserialize(data: Uint8Array): NetworkMessage {
    return JSON.parse(new TextDecoder().decode(data));
  }
}

export const ConnectionStateDefault: ConnectionState = {
  isConnected: false,
  clientId: -1,
  latency: 0,
};
