import React, { useState, useRef, useEffect } from 'react';
import { 
  Send, Sparkles, ExternalLink, Bot, User, CalendarPlus, Pill, Clock, 
  MapPin, Calendar, Check, Truck, Bell, Download
} from 'lucide-react';
import { MedicalFacts, AgentActionResult } from '../types';
import { chatWithHealthAgent } from '../services/geminiService';
import DoctorAvatar from './DoctorAvatar';

interface AgentChatProps {
  facts: MedicalFacts;
  onAction?: (action: AgentActionResult) => void;
}

interface Message {
  id: string;
  role: 'user' | 'agent';
  text: string;
  sources?: { uri: string; title: string }[];
  actionResult?: AgentActionResult;
}

const AgentChat: React.FC<AgentChatProps> = ({ facts, onAction }) => {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'init',
      role: 'agent',
      text: "I've analyzed your health data. I can help you book appointments, order these medicines, or set reminders."
    }
  ]);
  const [isThinking, setIsThinking] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isThinking]);

  // --- Logic for Real Actions ---

  const downloadICS = (data: any) => {
    const event = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'BEGIN:VEVENT',
      `DTSTART:${new Date().toISOString().replace(/-|:|\.\d\d\d/g, "")}`,
      `SUMMARY:Doctor Appointment: ${data.specialty}`,
      `DESCRIPTION:Reason: ${data.reason}`,
      `LOCATION:MediVoice Clinic`,
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\n');

    const blob = new Blob([event], { type: 'text/calendar;charset=utf-8' });
    const link = document.createElement('a');
    link.href = window.URL.createObjectURL(blob);
    link.setAttribute('download', `appointment_${data.id}.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const requestNotification = async (data: any) => {
    if (!("Notification" in window)) {
      alert("This browser does not support desktop notifications");
      return;
    }

    if (Notification.permission === "granted") {
      new Notification(`MediVoice Reminder`, { 
        body: `Time to take ${data.medication}.`,
        icon: 'https://cdn-icons-png.flaticon.com/512/3022/3022204.png' 
      });
    } else if (Notification.permission !== "denied") {
      const permission = await Notification.requestPermission();
      if (permission === "granted") {
        new Notification(`MediVoice Reminder`, { 
          body: `Reminder set for ${data.medication} at ${data.time}`,
          icon: 'https://cdn-icons-png.flaticon.com/512/3022/3022204.png'
        });
      }
    }
  };

  // --- Components for Action Cards ---

  const AppointmentCard = ({ data }: { data: any }) => (
    <div className="mt-3 bg-white dark:bg-slate-800 rounded-2xl p-4 border border-teal-100 dark:border-teal-900 shadow-lg w-full max-w-xs animate-in zoom-in-95 duration-300">
        <div className="flex justify-between items-start mb-3">
            <div className="flex items-center gap-2">
                <div className="bg-teal-100 dark:bg-teal-900/50 p-2 rounded-xl text-teal-600 dark:text-teal-400">
                    <Calendar size={20} />
                </div>
                <div>
                    <h4 className="font-bold text-slate-800 dark:text-white text-sm">Appointment Confirmed</h4>
                    <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">#{data.id}</span>
                </div>
            </div>
            <span className="bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 text-[10px] font-bold px-2 py-1 rounded-full uppercase animate-pulse">Confirmed</span>
        </div>
        
        <div className="space-y-2 mb-4">
            <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                <User size={14} className="text-slate-400" />
                <span className="font-semibold">{data.specialty}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                <Calendar size={14} className="text-slate-400" />
                <span>{data.date}</span>
            </div>
            {data.reason && (
                <div className="text-xs text-slate-500 dark:text-slate-400 italic pl-6">
                    "{data.reason}"
                </div>
            )}
        </div>

        <button 
            onClick={() => downloadICS(data)}
            className="w-full py-2 bg-teal-500 hover:bg-teal-600 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 active:scale-95 shadow-md shadow-teal-500/20"
        >
            <Download size={14} /> Add to Calendar
        </button>
    </div>
  );

  const OrderCard = ({ data }: { data: any }) => {
    const [status, setStatus] = useState(0); // 0: Processing, 1: Out, 2: Delivered

    const trackOrder = () => {
        if (status < 2) {
            setStatus(1);
            setTimeout(() => setStatus(2), 3000);
        }
    };

    return (
        <div className="mt-3 bg-white dark:bg-slate-800 rounded-2xl p-4 border border-blue-100 dark:border-blue-900 shadow-lg w-full max-w-xs animate-in zoom-in-95 duration-300">
            <div className="flex justify-between items-start mb-3">
                <div className="flex items-center gap-2">
                    <div className="bg-blue-100 dark:bg-blue-900/50 p-2 rounded-xl text-blue-600 dark:text-blue-400">
                        <Truck size={20} />
                    </div>
                    <div>
                        <h4 className="font-bold text-slate-800 dark:text-white text-sm">Pharmacy Order</h4>
                        <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">#{data.id}</span>
                    </div>
                </div>
            </div>

            <div className="bg-slate-50 dark:bg-slate-700/50 rounded-xl p-3 mb-4">
                 <div className="text-xs text-slate-500 dark:text-slate-400 font-medium mb-1">Items</div>
                 <div className="font-bold text-slate-700 dark:text-slate-200 text-sm">
                     {data.medications?.join(', ') || 'Prescribed Meds'}
                 </div>
                 <div className="flex justify-between mt-2 pt-2 border-t border-slate-200 dark:border-slate-600">
                     <span className="text-xs text-slate-500">Total</span>
                     <span className="text-sm font-bold text-slate-800 dark:text-white">{data.total}</span>
                 </div>
            </div>

            {/* Tracking Steps */}
            <div className="flex justify-between items-center mb-4 px-2 relative">
                <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-slate-200 dark:bg-slate-600 -z-0"></div>
                {[0, 1, 2].map((step) => (
                    <div key={step} className={`relative z-10 w-6 h-6 rounded-full flex items-center justify-center transition-all duration-500 ${status >= step ? 'bg-blue-500 text-white scale-110 shadow-lg shadow-blue-500/30' : 'bg-slate-200 dark:bg-slate-600 text-slate-400'}`}>
                         {status >= step && <Check size={12} />}
                    </div>
                ))}
            </div>
            <div className="text-center text-xs font-bold text-blue-600 dark:text-blue-400 mb-3">
                {status === 0 ? "Order Processing" : status === 1 ? "Out for Delivery" : "Delivered"}
            </div>

            <button 
                onClick={trackOrder}
                disabled={status === 2}
                className="w-full py-2 bg-blue-500 hover:bg-blue-600 disabled:bg-slate-300 dark:disabled:bg-slate-700 text-white rounded-xl text-xs font-bold transition-all active:scale-95 shadow-md shadow-blue-500/20"
            >
                {status === 2 ? "Order Complete" : "Track Real-Time"}
            </button>
        </div>
    );
  };

  const ReminderCard = ({ data }: { data: any }) => {
    const [isEnabled, setIsEnabled] = useState(false);

    const toggleReminder = () => {
        if (!isEnabled) {
            requestNotification(data);
        }
        setIsEnabled(!isEnabled);
    };

    return (
        <div className="mt-3 bg-white dark:bg-slate-800 rounded-2xl p-4 border border-purple-100 dark:border-purple-900 shadow-lg w-full max-w-xs animate-in zoom-in-95 duration-300">
            <div className="flex items-center gap-3 mb-4">
                <div className={`p-2 rounded-xl transition-colors ${isEnabled ? 'bg-purple-100 text-purple-600 dark:bg-purple-900 dark:text-purple-300' : 'bg-slate-100 text-slate-400 dark:bg-slate-700'}`}>
                    <Bell size={20} className={isEnabled ? 'animate-swing' : ''} />
                </div>
                <div>
                     <h4 className="font-bold text-slate-800 dark:text-white text-sm">Medication Reminder</h4>
                     <p className="text-xs text-slate-500 dark:text-slate-400">{data.frequency || 'Daily'}</p>
                </div>
            </div>
            
            <div className="flex justify-between items-center bg-slate-50 dark:bg-slate-700/50 p-3 rounded-xl mb-4">
                <span className="font-bold text-slate-700 dark:text-slate-200">{data.medication}</span>
                <div className="px-2 py-1 bg-white dark:bg-slate-600 rounded-lg text-xs font-bold shadow-sm border border-slate-100 dark:border-slate-500">
                    {data.time}
                </div>
            </div>

            <button 
                onClick={toggleReminder}
                className={`w-full py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 active:scale-95 ${
                    isEnabled 
                    ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/50 dark:text-purple-300 border border-purple-200 dark:border-purple-800' 
                    : 'bg-purple-500 hover:bg-purple-600 text-white shadow-md shadow-purple-500/20'
                }`}
            >
                {isEnabled ? (
                    <>
                        <Check size={14} /> Reminder Active
                    </>
                ) : (
                    "Enable System Notification"
                )}
            </button>
        </div>
    );
  };

  // --- Main Chat Logic ---

  const handleSend = async (textOverride?: string) => {
    const textToSend = textOverride || input;
    if (!textToSend.trim() || isThinking) return;

    const userMsg: Message = { id: Date.now().toString(), role: 'user', text: textToSend };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsThinking(true);

    try {
      const recentHistory = messages.slice(-3).map(m => ({ role: m.role, content: m.text }));
      
      const response = await chatWithHealthAgent(facts, userMsg.text, recentHistory);
      
      const agentMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'agent',
        text: response.text,
        sources: response.sources,
        actionResult: response.actionResult
      };
      
      setMessages(prev => [...prev, agentMsg]);

      // --- Trigger App State Update ---
      if (response.actionResult && response.actionResult.status === 'success' && onAction) {
        onAction(response.actionResult);
      }

    } catch (error) {
      setMessages(prev => [...prev, { 
        id: Date.now().toString(), 
        role: 'agent', 
        text: "I'm having trouble connecting right now. Please try again." 
      }]);
    } finally {
      setIsThinking(false);
    }
  };

  const QuickAction = ({ icon: Icon, text, prompt }: { icon: any, text: string, prompt: string }) => (
    <button 
      onClick={() => handleSend(prompt)}
      disabled={isThinking}
      className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 rounded-full text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-teal-50 dark:hover:bg-teal-900/30 hover:text-teal-700 dark:hover:text-teal-300 hover:border-teal-200 dark:hover:border-teal-700 transition-all shadow-sm active:scale-95 disabled:opacity-50"
    >
      <Icon size={14} />
      {text}
    </button>
  );

  return (
    <div className="bg-white/60 dark:bg-slate-800/60 backdrop-blur-xl rounded-[2.5rem] shadow-sm border border-white/50 dark:border-slate-700 overflow-hidden flex flex-col h-[600px] w-full mt-8 animate-slide-up shadow-xl shadow-teal-900/5">
      {/* Header */}
      <div className="p-5 border-b border-slate-100 dark:border-slate-700 bg-white/40 dark:bg-slate-900/40 flex items-center gap-3">
        <div className="bg-teal-100 dark:bg-teal-900/50 p-2 rounded-full">
            <Bot size={20} className="text-teal-600 dark:text-teal-400" />
        </div>
        <div>
            <h3 className="font-bold text-slate-800 dark:text-white">Dr. Doodle Assistant</h3>
            <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Online & Agentic</span>
            </div>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar scroll-smooth">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'} animate-slide-up`}>
            {/* Avatar */}
            <div className="shrink-0">
               {msg.role === 'agent' ? (
                   <div className="w-10 h-10 overflow-hidden rounded-full bg-teal-50 dark:bg-teal-900/20 border border-teal-100 dark:border-teal-800 shadow-sm">
                       <DoctorAvatar size="sm" expression="talking" />
                   </div>
               ) : (
                   <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-slate-500 dark:text-slate-300">
                       <User size={20} />
                   </div>
               )}
            </div>

            {/* Bubble */}
            <div className={`max-w-[85%] space-y-2`}>
                <div className={`p-4 rounded-2xl shadow-sm text-sm leading-relaxed transition-all ${
                    msg.role === 'user' 
                    ? 'bg-gradient-to-br from-blue-600 to-blue-700 text-white rounded-tr-none shadow-blue-500/20' 
                    : 'bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-tl-none border border-slate-100 dark:border-slate-600'
                }`}>
                    {msg.text}
                </div>
                
                {/* Render Action Cards if Present */}
                {msg.actionResult && (
                    <div className="origin-top-left">
                        {msg.actionResult.type === 'appointment' && <AppointmentCard data={msg.actionResult.data} />}
                        {msg.actionResult.type === 'order' && <OrderCard data={msg.actionResult.data} />}
                        {msg.actionResult.type === 'reminder' && <ReminderCard data={msg.actionResult.data} />}
                    </div>
                )}

                {/* Sources / Grounding */}
                {msg.sources && msg.sources.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-2">
                        {msg.sources.map((source, idx) => (
                            <a 
                                key={idx} 
                                href={source.uri} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-full text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-teal-600 dark:hover:text-teal-400 hover:border-teal-200 dark:hover:border-teal-800 transition-all shadow-sm hover:shadow-md hover:-translate-y-0.5"
                            >
                                <ExternalLink size={10} />
                                {source.title || 'Source'}
                            </a>
                        ))}
                    </div>
                )}
            </div>
          </div>
        ))}

        {isThinking && (
          <div className="flex gap-4 animate-pulse">
             <div className="w-10 h-10 overflow-hidden rounded-full bg-teal-50 dark:bg-teal-900/20 border border-teal-100 dark:border-teal-800">
                 <DoctorAvatar size="sm" expression="thinking" />
             </div>
             <div className="bg-white dark:bg-slate-700 p-4 rounded-2xl rounded-tl-none border border-slate-100 dark:border-slate-600 flex items-center gap-2">
                 <div className="w-2 h-2 bg-teal-400 rounded-full animate-bounce" style={{ animationDelay: '0s' }}></div>
                 <div className="w-2 h-2 bg-teal-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                 <div className="w-2 h-2 bg-teal-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
             </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-t border-slate-100 dark:border-slate-700">
        
        {/* Quick Actions Toolbar */}
        <div className="flex gap-2 mb-3 overflow-x-auto pb-1 scrollbar-hide">
            <QuickAction icon={CalendarPlus} text="Book Appt" prompt="Book a follow-up appointment with Dr. Smith for next Monday morning." />
            <QuickAction icon={Pill} text="Order Meds" prompt="Can you order these medications for me from CVS?" />
            <QuickAction icon={Clock} text="Set Reminder" prompt="Set a daily reminder for my antibiotics at 9 AM." />
        </div>

        <div className="relative flex items-center">
            <input 
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Ask Dr. Doodle to book, order, or explain..."
                disabled={isThinking}
                className="w-full pl-5 pr-14 py-4 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 rounded-full outline-none focus:ring-2 focus:ring-teal-500/50 transition-all placeholder:text-slate-400 disabled:opacity-50 shadow-inner"
            />
            <button 
                onClick={() => handleSend()}
                disabled={!input.trim() || isThinking}
                className="absolute right-2 p-2.5 bg-gradient-to-r from-teal-500 to-blue-600 text-white rounded-full shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:scale-100 disabled:shadow-none"
            >
                {isThinking ? <Sparkles size={20} className="animate-spin" /> : <Send size={20} fill="currentColor" />}
            </button>
        </div>
      </div>
    </div>
  );
};

export default AgentChat;