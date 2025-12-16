import React, { useState } from 'react';
import { ConnectionConfig, ConnectionStatus } from '../MQTT_types';
import { Wifi, WifiOff, Settings2, Lock, Globe } from 'lucide-react';

interface ConnectionPanelProps {
  status: ConnectionStatus;
  config: ConnectionConfig;
  onConnect: (config: ConnectionConfig) => void;
  onDisconnect: () => void;
}

export const ConnectionPanel: React.FC<ConnectionPanelProps> = ({
  status,
  config: initialConfig,
  onConnect,
  onDisconnect,
}) => {
  const [config, setConfig] = useState<ConnectionConfig>(initialConfig);
  const [isExpanded, setIsExpanded] = useState(() => {
    // Desktop: expanded by default, Mobile: collapsed by default
    if (typeof window !== 'undefined') {
      return window.innerWidth >= 768; // md breakpoint
    }
    return true;
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setConfig((prev) => ({
      ...prev,
      [name]: name === 'port' ? parseInt(value, 10) : value,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onConnect(config);
  };

  const isConnected = status === ConnectionStatus.CONNECTED;
  const isConnecting = status === ConnectionStatus.CONNECTING;

  return (
    <div className="bg-slate-900 border-b border-slate-800 p-4 shadow-md">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <div className={`p-2 rounded-lg flex-shrink-0 ${isConnected ? 'bg-green-500/10 text-green-400' : 'bg-slate-800 text-slate-400'}`}>
            {isConnected ? <Wifi className="w-5 h-5" /> : <WifiOff className="w-5 h-5" />}
          </div>
          <div className="min-w-0">
            <h2 className="font-semibold text-white text-sm md:text-base">Broker Connection</h2>
            <div className="flex items-center gap-2 text-xs">
              <span className={`w-2 h-2 rounded-full flex-shrink-0 ${
                status === ConnectionStatus.CONNECTED ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)]' :
                status === ConnectionStatus.CONNECTING ? 'bg-yellow-500 animate-pulse' :
                status === ConnectionStatus.ERROR ? 'bg-red-500' :
                'bg-slate-500'
              }`} />
              <span className="text-slate-400 font-mono uppercase truncate">{status}</span>
            </div>
          </div>
        </div>
        <div className="flex gap-2 ml-2 flex-shrink-0">
          {!isConnected ? (
            <button
              type="submit"
              onClick={() => {
                const form = document.querySelector('form[data-connection-form]') as HTMLFormElement;
                if (form) form.requestSubmit();
              }}
              disabled={status === ConnectionStatus.CONNECTING}
              className="text-xs md:text-sm bg-mqtt-600 hover:bg-mqtt-500 text-white font-medium py-1.5 px-2 md:px-4 rounded transition-colors shadow-lg shadow-mqtt-900/20 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
            >
              {status === ConnectionStatus.CONNECTING ? 'Connecting...' : 'Connect'}
            </button>
          ) : (
            <button
              type="button"
              onClick={onDisconnect}
              className="text-xs md:text-sm bg-red-600/10 hover:bg-red-600/20 text-red-500 border border-red-900/50 font-medium py-1.5 px-2 md:px-4 rounded transition-colors whitespace-nowrap"
            >
              Disconnect
            </button>
          )}
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="text-slate-400 hover:text-white transition-colors flex-shrink-0"
            title={isExpanded ? "Collapse" : "Expand"}
          >
            <Settings2 className={`w-5 h-5 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
          </button>
        </div>
      </div>

      {isExpanded && (
        <form onSubmit={handleSubmit} data-connection-form className="grid grid-cols-1 md:grid-cols-12 gap-4 animate-in fade-in slide-in-from-top-2 duration-300">
          <div className="md:col-span-2 space-y-1">
            <label className="text-xs font-medium text-slate-500 uppercase">Protocol</label>
            <div className="relative">
              <select
                name="protocol"
                value={config.protocol}
                onChange={handleChange}
                disabled={isConnected}
                className="w-full bg-slate-950 border border-slate-700 text-white text-sm rounded-md px-3 py-2 focus:ring-2 focus:ring-mqtt-500 focus:outline-none appearance-none disabled:opacity-50"
              >
                <option value="ws">ws://</option>
                <option value="wss">wss://</option>
              </select>
              {config.protocol === 'wss' && <Lock className="w-3 h-3 text-green-400 absolute right-3 top-3 pointer-events-none" />}
            </div>
          </div>

          <div className="md:col-span-4 space-y-1">
            <label className="text-xs font-medium text-slate-500 uppercase">Host</label>
            <div className="relative">
              <input
                type="text"
                name="host"
                value={config.host}
                onChange={handleChange}
                disabled={isConnected}
                placeholder="broker.emqx.io"
                className="w-full bg-slate-950 border border-slate-700 text-white text-sm rounded-md pl-9 py-2 focus:ring-2 focus:ring-mqtt-500 focus:outline-none disabled:opacity-50"
              />
              <Globe className="w-4 h-4 text-slate-500 absolute left-3 top-2.5 pointer-events-none" />
            </div>
          </div>

          <div className="md:col-span-2 space-y-1">
            <label className="text-xs font-medium text-slate-500 uppercase">Port</label>
            <input
              type="number"
              name="port"
              value={config.port}
              onChange={handleChange}
              disabled={isConnected}
              className="w-full bg-slate-950 border border-slate-700 text-white text-sm rounded-md px-3 py-2 focus:ring-2 focus:ring-mqtt-500 focus:outline-none disabled:opacity-50"
            />
          </div>

          <div className="md:col-span-2 space-y-1">
             <label className="text-xs font-medium text-slate-500 uppercase">Path</label>
            <input
              type="text"
              name="path"
              value={config.path}
              onChange={handleChange}
              disabled={isConnected}
              placeholder="/mqtt"
              className="w-full bg-slate-950 border border-slate-700 text-white text-sm rounded-md px-3 py-2 focus:ring-2 focus:ring-mqtt-500 focus:outline-none disabled:opacity-50"
            />
          </div>

          <div className="md:col-span-2 flex items-end">
            {/* Buttons moved to header for better mobile UX */}
          </div>
        </form>
      )}
    </div>
  );
};