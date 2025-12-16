import React, { useState } from 'react';
import { Send, Plus, X, Radio, ChevronDown } from 'lucide-react';
import { Subscription, ConnectionStatus } from '../MQTT_types';

interface ToolsPanelProps {
  status: ConnectionStatus;
  subscriptions: Subscription[];
  onSubscribe: (topic: string, qos: 0 | 1 | 2) => void;
  onUnsubscribe: (topic: string) => void;
  onPublish: (topic: string, message: string, retain: boolean) => void;
}

export const ToolsPanel: React.FC<ToolsPanelProps> = ({
  status,
  subscriptions,
  onSubscribe,
  onUnsubscribe,
  onPublish,
}) => {
  // Subscribe State
  const [subTopic, setSubTopic] = useState('test/topic/#');
  const [subQos, setSubQos] = useState<0 | 1 | 2>(0);

  // Publish State
  const [pubTopic, setPubTopic] = useState('test/topic/1');
  const [pubMessage, setPubMessage] = useState('{"hello": "world"}');
  const [retain, setRetain] = useState(false);

  // Accordion State
  const [isSubscriptionExpanded, setIsSubscriptionExpanded] = useState(true);
  const [isPublishExpanded, setIsPublishExpanded] = useState(true);

  const isConnected = status === ConnectionStatus.CONNECTED;

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subTopic) return;
    onSubscribe(subTopic, subQos);
    setSubTopic('');
  };

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pubTopic || !pubMessage) return;
    onPublish(pubTopic, pubMessage, retain);
  };

  return (
    <div className="flex flex-col gap-4 h-auto md:h-full">
      {/* Subscribe Section */}
      <div className="bg-slate-900 rounded-xl border border-slate-800 shadow-lg p-4">
        <button
          onClick={() => setIsSubscriptionExpanded(!isSubscriptionExpanded)}
          className="w-full flex items-center justify-between text-sm font-semibold text-white hover:text-purple-400 transition-colors mb-3"
        >
          <div className="flex items-center gap-2">
            <Radio className="w-4 h-4 text-purple-400" />
            Subscriptions
          </div>
          <ChevronDown 
            className={`w-4 h-4 transition-transform ${isSubscriptionExpanded ? 'rotate-180' : ''}`}
          />
        </button>
        
        {isSubscriptionExpanded && (
          <div className="animate-in fade-in slide-in-from-top-2 duration-200">
            <form onSubmit={handleSubscribe} className="flex gap-2 mb-4">
              <input
                type="text"
                value={subTopic}
                onChange={(e) => setSubTopic(e.target.value)}
                disabled={!isConnected}
                placeholder="Topic (e.g. home/sensors/#)"
                className="flex-1 bg-slate-950 border border-slate-700 text-white text-xs rounded px-3 py-2 focus:ring-1 focus:ring-purple-500 focus:border-purple-500 outline-none disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={!isConnected || !subTopic}
                className="bg-purple-600 hover:bg-purple-500 text-white p-2 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Plus className="w-4 h-4" />
              </button>
            </form>

            <div className="space-y-2 max-h-[150px] overflow-y-auto custom-scrollbar">
              {subscriptions.length === 0 && (
                <p className="text-xs text-slate-500 text-center py-2 italic">No active subscriptions</p>
              )}
              {subscriptions.map((sub) => (
                <div key={sub.topic} className="flex items-center justify-between bg-slate-800/50 px-3 py-2 rounded text-xs border border-slate-700">
                  <div className="flex items-center gap-2 overflow-hidden">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: sub.color }}></span>
                    <span className="font-mono text-slate-300 truncate" title={sub.topic}>{sub.topic}</span>
                    <span className="px-1.5 py-0.5 rounded bg-slate-900 text-slate-500 text-[10px]">QoS {sub.qos}</span>
                  </div>
                  <button
                    onClick={() => onUnsubscribe(sub.topic)}
                    className="text-slate-500 hover:text-red-400 ml-2"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Publish Section */}
      <div className="bg-slate-900 rounded-xl border border-slate-800 shadow-lg p-4 flex-1 flex flex-col">
        <button
          onClick={() => setIsPublishExpanded(!isPublishExpanded)}
          className="flex items-center justify-between text-sm font-semibold text-white hover:text-mqtt-400 transition-colors mb-3"
        >
          <div className="flex items-center gap-2">
            <Send className="w-4 h-4 text-mqtt-400" />
            Publish
          </div>
          <ChevronDown 
            className={`w-4 h-4 transition-transform ${isPublishExpanded ? 'rotate-180' : ''}`}
          />
        </button>
        
        {isPublishExpanded && (
          <div className="animate-in fade-in slide-in-from-top-2 duration-200 flex-1 flex flex-col">
            <form onSubmit={handlePublish} className="flex flex-col gap-3 flex-1">
              <div>
                <label className="text-[10px] uppercase text-slate-500 font-bold mb-1 block">Topic</label>
                <input
                  type="text"
                  value={pubTopic}
                  onChange={(e) => setPubTopic(e.target.value)}
                  disabled={!isConnected}
                  className="w-full bg-slate-950 border border-slate-700 text-white text-xs rounded px-3 py-2 focus:ring-1 focus:ring-mqtt-500 outline-none disabled:opacity-50"
                />
              </div>

              <div className="flex-1 flex flex-col">
                <label className="text-[10px] uppercase text-slate-500 font-bold mb-1 block">Message</label>
                <textarea
                  value={pubMessage}
                  onChange={(e) => setPubMessage(e.target.value)}
                  disabled={!isConnected}
                  className="w-full flex-1 bg-slate-950 border border-slate-700 text-white text-xs rounded px-3 py-2 font-mono focus:ring-1 focus:ring-mqtt-500 outline-none resize-none disabled:opacity-50"
                  placeholder="{ JSON or Text }"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={retain}
                    onChange={(e) => setRetain(e.target.checked)}
                    disabled={!isConnected}
                    className="rounded bg-slate-950 border-slate-700 text-mqtt-500 focus:ring-0 w-3 h-3"
                  />
                  <span className="text-xs text-slate-400">Retain</span>
                </label>

                <button
                  type="submit"
                  disabled={!isConnected}
                  className="bg-mqtt-600 hover:bg-mqtt-500 text-white text-xs font-medium py-2 px-4 rounded flex items-center gap-2 transition-all shadow-[0_0_15px_rgba(14,165,233,0.3)] disabled:opacity-50 disabled:shadow-none disabled:cursor-not-allowed"
                >
                  Publish <Send className="w-3 h-3" />
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};