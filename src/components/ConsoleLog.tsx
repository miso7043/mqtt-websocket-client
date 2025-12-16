import React, { useEffect, useRef } from 'react';
import { MqttMessage, MessageType } from '../MQTT_types';
import { ArrowDownLeft, ArrowUpRight, Info, Trash2, Pause, Play } from 'lucide-react';

interface ConsoleLogProps {
  messages: MqttMessage[];
  onClear: () => void;
  isPaused: boolean;
  onTogglePause: () => void;
}

export const ConsoleLog: React.FC<ConsoleLogProps> = ({ messages, onClear, isPaused, onTogglePause }) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isPaused && bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isPaused]);

  return (
    <div className="flex flex-col h-full w-full bg-slate-900 rounded-xl overflow-hidden border border-slate-800 shadow-xl">
      <div className="bg-slate-950 p-3 border-b border-slate-800 flex justify-between items-center flex-shrink-0">
        <h3 className="text-sm font-semibold text-slate-300 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
          Console Log ({messages.length})
        </h3>
        <div className="flex gap-2">
           <button
            onClick={onTogglePause}
            className={`p-1.5 rounded-md transition-colors ${isPaused ? 'bg-yellow-500/10 text-yellow-500' : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}
            title={isPaused ? "Resume Auto-scroll" : "Pause Auto-scroll"}
          >
            {isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
          </button>
          <button
            onClick={onClear}
            className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-red-400/10 rounded-md transition-colors"
            title="Clear Log"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-2 font-mono text-sm relative min-h-0">
        {messages.length === 0 && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-600">
            <Info className="w-8 h-8 mb-2 opacity-50" />
            <p>No messages yet</p>
            <p className="text-xs">Connect and subscribe to a topic to see activity</p>
          </div>
        )}
        
        {messages.map((msg) => (
          <div 
            key={msg.id} 
            className={`group flex gap-3 p-3 rounded-lg border transition-all ${
              msg.type === MessageType.INCOMING 
                ? 'bg-slate-800/50 border-slate-700/50 hover:bg-slate-800' 
                : msg.type === MessageType.OUTGOING
                ? 'bg-mqtt-900/10 border-mqtt-900/20 hover:bg-mqtt-900/20'
                : 'bg-slate-900 border-dashed border-slate-700 text-slate-500 py-1'
            }`}
          >
            {/* Icon Column */}
            <div className="flex-shrink-0 mt-0.5">
              {msg.type === MessageType.INCOMING && <ArrowDownLeft className="w-4 h-4 text-green-400" />}
              {msg.type === MessageType.OUTGOING && <ArrowUpRight className="w-4 h-4 text-mqtt-400" />}
              {msg.type === MessageType.SYSTEM && <Info className="w-4 h-4" />}
            </div>

            {/* Content Column */}
            <div className="flex-1 min-w-0 overflow-hidden">
              <div className="flex items-center gap-2 mb-1">
                {msg.type !== MessageType.SYSTEM && (
                  <span className="px-1.5 py-0.5 rounded bg-slate-950 text-slate-300 text-[10px] font-medium border border-slate-800 truncate max-w-[200px]" title={msg.topic}>
                    {msg.topic}
                  </span>
                )}
                <span className="text-[10px] text-slate-500 ml-auto flex-shrink-0">
                  {new Date(msg.timestamp).toLocaleTimeString()}
                </span>
              </div>
              
              <div className="break-all whitespace-pre-wrap text-slate-300 leading-relaxed">
                {msg.payload}
              </div>
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
    </div>
  );
};