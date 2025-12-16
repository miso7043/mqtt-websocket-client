import React, { useState, useEffect, useRef, useCallback } from 'react';
import mqtt from 'mqtt';
import { ConnectionPanel } from './components/ConnectionPanel';
import { ConsoleLog } from './components/ConsoleLog';
import { ToolsPanel } from './components/ToolsPanel';
import { ConnectionConfig, ConnectionStatus, MessageType, MqttMessage, Subscription } from './MQTT_types';
import { Activity } from 'lucide-react';

// Default public broker configuration (WebSockets)
const DEFAULT_CONFIG: ConnectionConfig = {
  protocol: 'wss',
  host: 'broker.emqx.io',
  port: 8084,
  path: '/mqtt',
  clientId: `mqtt-explorer-${Math.random().toString(16).substring(2, 8)}`,
};

function MqttWebsocket() {
  const [status, setStatus] = useState<ConnectionStatus>(ConnectionStatus.DISCONNECTED);
  const [messages, setMessages] = useState<MqttMessage[]>([]);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [isLogPaused, setIsLogPaused] = useState(false);
  
  // MQTT Client Reference (to avoid re-renders on client object changes)
  const clientRef = useRef<mqtt.MqttClient | null>(null);

  // Helper to add message to log
  const addMessage = useCallback((message: Omit<MqttMessage, 'id'>) => {
    const newMessage = { ...message, id: Math.random().toString(36).substring(7) };
    setMessages((prev) => {
      // Keep only last 500 messages to prevent memory issues in long sessions
      const updated = [...prev, newMessage];
      if (updated.length > 500) return updated.slice(updated.length - 500);
      return updated;
    });
  }, []);

  const handleConnect = (config: ConnectionConfig) => {
    if (clientRef.current) {
      clientRef.current.end();
    }

    setStatus(ConnectionStatus.CONNECTING);
    addMessage({
      topic: 'system',
      payload: `Connecting to ${config.protocol}://${config.host}:${config.port}${config.path}...`,
      type: MessageType.SYSTEM,
      timestamp: Date.now(),
    });

    const connectUrl = `${config.protocol}://${config.host}:${config.port}${config.path}`;
    
    try {
      const client = mqtt.connect(connectUrl, {
        clientId: config.clientId,
        username: config.username,
        password: config.password,
        clean: true,
        connectTimeout: 4000,
        reconnectPeriod: 1000,
      });

      client.on('connect', () => {
        setStatus(ConnectionStatus.CONNECTED);
        addMessage({
          topic: 'system',
          payload: 'Connected successfully',
          type: MessageType.SYSTEM,
          timestamp: Date.now(),
        });
      });

      client.on('message', (topic, payload) => {
        const payloadStr = payload.toString();
        addMessage({
          topic,
          payload: payloadStr,
          type: MessageType.INCOMING,
          timestamp: Date.now(),
        });
      });

      client.on('error', (err) => {
        console.error('Connection error: ', err);
        setStatus(ConnectionStatus.ERROR);
        addMessage({
          topic: 'system',
          payload: `Error: ${err.message}`,
          type: MessageType.SYSTEM,
          timestamp: Date.now(),
        });
        client.end();
      });

      client.on('close', () => {
        // Only set disconnected if we were previously connected or connecting
        // This prevents 'close' events during intended disconnects from flashing states weirdly
        if (status !== ConnectionStatus.DISCONNECTED) {
            setStatus(ConnectionStatus.DISCONNECTED);
        }
      });

      clientRef.current = client;
    } catch (error) {
      setStatus(ConnectionStatus.ERROR);
      addMessage({
        topic: 'system',
        payload: `Failed to initialize client: ${(error as Error).message}`,
        type: MessageType.SYSTEM,
        timestamp: Date.now(),
      });
    }
  };

  const handleDisconnect = () => {
    if (clientRef.current) {
      clientRef.current.end();
      clientRef.current = null;
    }
    setStatus(ConnectionStatus.DISCONNECTED);
    setSubscriptions([]);
    addMessage({
      topic: 'system',
      payload: 'Disconnected by user',
      type: MessageType.SYSTEM,
      timestamp: Date.now(),
    });
  };

  const handleSubscribe = (topic: string, qos: 0 | 1 | 2) => {
    if (!clientRef.current || status !== ConnectionStatus.CONNECTED) return;

    clientRef.current.subscribe(topic, { qos }, (err) => {
      if (err) {
        addMessage({
          topic: 'system',
          payload: `Subscription failed: ${err.message}`,
          type: MessageType.SYSTEM,
          timestamp: Date.now(),
        });
      } else {
        // Generate a random pastel color for the topic tag
        const hue = Math.floor(Math.random() * 360);
        const color = `hsl(${hue}, 70%, 60%)`;
        
        setSubscriptions((prev) => [
          ...prev.filter(s => s.topic !== topic), // remove duplicate if exists
          { topic, qos, color }
        ]);
        
        addMessage({
          topic: 'system',
          payload: `Subscribed to ${topic} (QoS ${qos})`,
          type: MessageType.SYSTEM,
          timestamp: Date.now(),
        });
      }
    });
  };

  const handleUnsubscribe = (topic: string) => {
    if (!clientRef.current) return;
    
    clientRef.current.unsubscribe(topic, undefined, (err) => {
      if (!err) {
        setSubscriptions(prev => prev.filter(s => s.topic !== topic));
        addMessage({
          topic: 'system',
          payload: `Unsubscribed from ${topic}`,
          type: MessageType.SYSTEM,
          timestamp: Date.now(),
        });
      }
    });
  };

  const handlePublish = (topic: string, message: string, retain: boolean) => {
    if (!clientRef.current || status !== ConnectionStatus.CONNECTED) return;

    try {
        clientRef.current.publish(topic, message, { retain, qos: 0 }, (err) => {
            if (err) {
                addMessage({
                    topic: 'system',
                    payload: `Publish error: ${err.message}`,
                    type: MessageType.SYSTEM,
                    timestamp: Date.now(),
                });
            } else {
                addMessage({
                    topic,
                    payload: message,
                    type: MessageType.OUTGOING,
                    timestamp: Date.now(),
                });
            }
        });
    } catch (e) {
        console.error(e);
    }
  };

  const handleClearLog = () => setMessages([]);

  return (
    <div className="flex flex-col h-screen w-full bg-slate-950 text-slate-200">
        
      {/* Header */}
      <ConnectionPanel 
        status={status} 
        config={DEFAULT_CONFIG} 
        onConnect={handleConnect} 
        onDisconnect={handleDisconnect} 
      />

      {/* Main Content */}
      <main className="flex-1 flex flex-col md:flex-row overflow-hidden p-4 gap-4 min-h-0">
        
        {/* Left: Tools (Publish/Subscribe) - Desktop: Fixed Width, Mobile: Full Width with Auto Height */}
        <div className="w-full md:w-80 md:flex-shrink-0 flex flex-col h-auto md:h-full overflow-y-auto md:overflow-y-auto">
            <ToolsPanel 
                status={status}
                subscriptions={subscriptions}
                onSubscribe={handleSubscribe}
                onUnsubscribe={handleUnsubscribe}
                onPublish={handlePublish}
            />
        </div>

        {/* Center: Message Log - Desktop: Flex 1, Mobile: Full Width */}
        <div className="w-full flex-1 h-auto md:h-full overflow-y-auto min-h-0">
          <ConsoleLog 
            messages={messages} 
            onClear={handleClearLog} 
            isPaused={isLogPaused}
            onTogglePause={() => setIsLogPaused(!isLogPaused)}
          />
        </div>

      </main>

      {/* Mobile Footer for connection status if needed, usually just header is enough */}
      <div className="md:hidden border-t border-slate-900 p-2 text-center text-xs text-slate-600">
        Vertical layout on mobile • Expand connection panel for settings
      </div>
    </div>
  );
}

export default MqttWebsocket;