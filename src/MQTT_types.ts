export enum ConnectionStatus {
  DISCONNECTED = 'Disconnected',
  CONNECTING = 'Connecting',
  CONNECTED = 'Connected',
  ERROR = 'Error',
}

export enum MessageType {
  INCOMING = 'incoming',
  OUTGOING = 'outgoing',
  SYSTEM = 'system',
}

export interface MqttMessage {
  id: string;
  topic: string;
  payload: string;
  type: MessageType;
  timestamp: number;
  qos?: number;
  retain?: boolean;
}

export interface ConnectionConfig {
  protocol: 'ws' | 'wss';
  host: string;
  port: number;
  path: string; // usually '/mqtt'
  clientId: string;
  username?: string;
  password?: string;
}

export interface Subscription {
  topic: string;
  qos: 0 | 1 | 2;
  color: string; // UI color helper
}
