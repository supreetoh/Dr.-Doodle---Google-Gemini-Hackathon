import React, { useState } from 'react';
import { HealthPlanResponse, AgentActionResult } from '../types';
import { 
  AlertTriangle, Calendar, CheckCircle2, Clock, Pill, Stethoscope, 
  ShieldAlert, Activity, Syringe, Droplet, Volume2, Share2, 
  VolumeX, Copy, Check, MessageSquare, CreditCard, ChevronDown, ArrowLeft, 
  Heart, Utensils, Smile, Frown, Meh, GlassWater
} from 'lucide-react';
import DoctorAvatar from './DoctorAvatar';
import AgentChat from './AgentChat';
import MedicalCardModal from './MedicalCardModal';

interface HealthDashboardProps {
  data: HealthPlanResponse;
  onBack: () => void;
  onAgentAction: (action: AgentActionResult) => void;
}

const HealthDashboard: React.FC<HealthDashboardProps> = ({ data, onBack, onAgentAction }) => {
  const { facts, tasks, red_flags_detected } = data;
  const [isPlaying, setIsPlaying] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [showCardModal, setShowCardModal] = useState(false);
  
  // New State for Authentic Widgets
  const [waterCount, setWaterCount] = useState(3);
  const [mood, setMood] = useState<'happy' | 'neutral' | 'sad' | null>(null);

  const renderIcon = (type: string) => {
    switch (type) {
        case 'liquid': return <Droplet className="w-5 h-5" />;
        case 'injection': return <Syringe className="w-5 h-5" />;
        case 'other': return <Activity className="w-5 h-5" />;
        default: return <Pill className="w-5 h-5" />;
    }
  };

  const handleSpeak = () => {
    if (isPlaying) {
      window.speechSynthesis.cancel();
      setIsPlaying(false);
      return;
    }

    const text = `Summary: ${facts.summary}. Medications: ${facts.medications.map(m => m.name).join(', ')}. Advice: ${facts.doctor_advice}`;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.onend = () => setIsPlaying(false);
    window.speechSynthesis.speak(utterance);
    setIsPlaying(true);
  };

  const handleCopy = () => {
      const textToCopy = `MediVoice Plan:\n\n${facts.summary}\n\nMedications:\n${facts.medications.map(m => `- ${m.name} (${m.dosage})`).join('\n')}\n\nAdvice:\n${facts.doctor_advice}`;
      navigator.clipboard.writeText(textToCopy);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <div className="w-full max-w-7xl mx-auto pb-40 animate-slide-up px-4 sm:px-6">
      
      {/* 1. Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-6 mb-8 bg-white/70 dark:bg-slate-800/70 backdrop-blur-2xl p-6 rounded-[2.5rem] border border-white/50 dark:border-slate-700 shadow-xl relative z-10">
         <div className="flex items-center gap-5 w-full md:w-auto">
             <button 
                onClick={onBack}
                className="p-4 rounded-full bg-white dark:bg-slate-700 text-slate-600 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-600 shadow-sm border border-slate-200 dark:border-slate-600 transition-all hover:-translate-x-1 group shrink-0"
             >
                <ArrowLeft size={22} className="group-hover:text-teal-500 transition-colors" />
             </button>
             <div className="hidden sm:block shrink-0">
                 <DoctorAvatar size="sm" expression={isPlaying ? 'talking' : 'happy'} />
             </div>
             <div>
                 <h2 className="text-2xl md:text-3xl font-extrabold text-slate-800 dark:text-white tracking-tight">Your Care Plan</h2>
                 <p className="text-slate-500 dark:text-slate-400 font-medium flex items-center gap-2 mt-1">
                    <span className="w-2 h-2 rounded-full bg-teal-500 animate-pulse"></span>
                    Analysis Generated Successfully
                 </p>
             </div>
         </div>

         <div className="flex gap-3 self-end md:self-auto">
             <button 
                onClick={handleSpeak}
                className={`p-4 rounded-2xl transition-all border border-transparent active:scale-95 shadow-sm ${isPlaying ? 'bg-teal-100 text-teal-700 dark:bg-teal-900/50 dark:text-teal-300 animate-pulse' : 'bg-white dark:bg-slate-700 text-slate-500 dark:text-slate-300 hover:bg-teal-50 dark:hover:bg-slate-600 hover:text-teal-600'}`}
                title="Read Aloud"
             >
                 {isPlaying ? <VolumeX size={22} /> : <Volume2 size={22} />}
             </button>
             <button 
                onClick={() => setShowCardModal(true)}
                className="p-4 rounded-2xl bg-white dark:bg-slate-700 text-slate-500 dark:text-slate-300 hover:bg-indigo-50 dark:hover:bg-slate-600 hover:text-indigo-600 transition-all group active:scale-95 shadow-sm"
                title="Generate Medical ID Card"
             >
                 <CreditCard size={22} />
             </button>
             <button 
                onClick={handleCopy}
                className="p-4 rounded-2xl bg-white dark:bg-slate-700 text-slate-500 dark:text-slate-300 hover:bg-green-50 dark:hover:bg-slate-600 hover:text-green-600 transition-all active:scale-95 shadow-sm"
                title="Copy to Clipboard"
             >
                 {isCopied ? <Check size={22} className="text-green-600" /> : <Copy size={22} />}
             </button>
         </div>
      </div>

      {/* 2. Urgent Alerts */}
      {red_flags_detected && (
           <div className="mb-8 bg-red-50/95 dark:bg-red-900/30 rounded-[2.5rem] p-8 border border-red-200 dark:border-red-800 flex flex-col sm:flex-row gap-6 items-start shadow-lg shadow-red-500/10 animate-pulse-soft">
            <div className="p-5 bg-red-100 dark:bg-red-800 text-red-600 dark:text-red-100 rounded-3xl shrink-0 shadow-inner">
                <ShieldAlert size={40} />
            </div>
            <div>
                <h3 className="font-extrabold text-red-700 dark:text-red-100 text-2xl mb-2">Medical Attention Needed</h3>
                <p className="text-red-700/80 dark:text-red-200/90 leading-relaxed font-medium text-lg">
                    We detected specific symptoms or conditions that may require immediate medical attention. Please review the warnings section below and consult a doctor.
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                    {facts.warnings.map((w, i) => (
                        <span key={i} className="px-3 py-1 bg-red-200/50 dark:bg-red-900/50 text-red-800 dark:text-red-200 rounded-lg text-sm font-bold border border-red-200 dark:border-red-800">
                            {w}
                        </span>
                    ))}
                </div>
            </div>
          </div>
      )}

      {/* 3. BENTO GRID LAYOUT */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
          
          {/* A. Summary Box (Large, spans 2 cols, 2 rows on large) */}
          <div className="md:col-span-2 lg:col-span-2 lg:row-span-2 bg-gradient-to-br from-white/80 to-blue-50/50 dark:from-slate-800/80 dark:to-slate-900/80 backdrop-blur-2xl rounded-[3rem] p-8 shadow-sm border border-white/60 dark:border-slate-700 relative overflow-hidden group">
               <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-gradient-to-br from-blue-200/40 to-teal-200/40 dark:from-blue-900/20 dark:to-teal-900/20 rounded-full blur-3xl -mr-32 -mt-32 pointer-events-none"></div>
               <div className="relative z-10 h-full flex flex-col">
                   <div className="flex items-center gap-4 mb-6">
                       <span className="bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 p-4 rounded-2xl">
                           <Activity size={28} />
                       </span>
                       <h3 className="text-2xl font-extrabold text-slate-800 dark:text-white">Visit Analysis</h3>
                   </div>
                   <p className="text-slate-700 dark:text-slate-200 text-xl leading-relaxed font-medium flex-1">
                       {facts.summary}
                   </p>
                   <div className="mt-8">
                       <p className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-3">Detected Symptoms</p>
                       <div className="flex flex-wrap gap-3">
                           {facts.symptoms.map((sym, i) => (
                               <span key={i} className="px-5 py-2.5 bg-white dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-200 rounded-xl text-sm font-bold shadow-sm">
                                   {sym}
                               </span>
                           ))}
                       </div>
                   </div>
               </div>
          </div>

          {/* B. Vitals Box */}
          <div className="md:col-span-1 bg-white/60 dark:bg-slate-800/60 backdrop-blur-xl rounded-[2.5rem] p-6 shadow-sm border border-white/60 dark:border-slate-700 flex flex-col">
              <div className="flex items-center gap-3 mb-4 text-rose-500">
                  <Heart size={24} fill="currentColor" className="opacity-80" />
                  <h3 className="font-bold text-lg text-slate-800 dark:text-white">Vitals</h3>
              </div>
              {facts.vital_signs && facts.vital_signs.length > 0 ? (
                  <div className="space-y-4 flex-1">
                      {facts.vital_signs.map((vital, i) => (
                          <div key={i} className="flex justify-between items-center p-3 bg-white/50 dark:bg-slate-700/30 rounded-2xl border border-slate-100 dark:border-slate-600">
                              <div>
                                  <p className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase">{vital.label}</p>
                                  <p className="text-lg font-bold text-slate-800 dark:text-white">{vital.value} <span className="text-xs font-normal text-slate-500">{vital.unit}</span></p>
                              </div>
                              <div className={`w-3 h-3 rounded-full ${vital.status === 'normal' ? 'bg-green-400' : 'bg-orange-400 animate-pulse'}`}></div>
                          </div>
                      ))}
                  </div>
              ) : (
                  <div className="flex-1 flex flex-col items-center justify-center text-slate-400 dark:text-slate-500">
                      <p className="text-sm">No vitals extracted</p>
                  </div>
              )}
          </div>

          {/* C. Wellness Score (New Widget) */}
           <div className="md:col-span-1 bg-white/60 dark:bg-slate-800/60 backdrop-blur-xl rounded-[2.5rem] p-6 shadow-sm border border-white/60 dark:border-slate-700 flex flex-col items-center justify-center relative overflow-hidden">
               <div className="absolute inset-0 bg-gradient-to-t from-teal-500/10 to-transparent"></div>
               <div className="relative w-32 h-32 flex items-center justify-center">
                   <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                       <circle cx="50" cy="50" r="40" fill="none" stroke="#e2e8f0" strokeWidth="8" className="dark:stroke-slate-700" />
                       <circle cx="50" cy="50" r="40" fill="none" stroke="#14b8a6" strokeWidth="8" strokeDasharray="251.2" strokeDashoffset="50" strokeLinecap="round" />
                   </svg>
                   <div className="absolute inset-0 flex flex-col items-center justify-center">
                       <span className="text-3xl font-extrabold text-slate-800 dark:text-white">85</span>
                       <span className="text-[10px] font-bold uppercase text-slate-400">Wellness</span>
                   </div>
               </div>
               <p className="text-xs text-slate-500 font-medium mt-2 text-center">Looking good today!</p>
           </div>

          {/* D. Medications */}
          <div className="md:col-span-2 lg:col-span-2 bg-teal-50/80 dark:bg-teal-900/10 backdrop-blur-xl rounded-[2.5rem] p-8 border border-teal-100 dark:border-teal-900/50">
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-4">
                        <span className="bg-teal-100 dark:bg-teal-900/40 text-teal-700 dark:text-teal-300 p-3 rounded-2xl">
                             <Pill size={24} />
                        </span>
                        <h3 className="text-2xl font-bold text-slate-800 dark:text-white">Medications</h3>
                    </div>
                </div>
                
                {facts.medications.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {facts.medications.map((med, idx) => (
                             <div key={idx} className="bg-white dark:bg-slate-800 p-5 rounded-[1.5rem] border border-teal-100 dark:border-slate-600 shadow-sm hover:shadow-md transition-all group">
                                 <div className="flex justify-between items-start mb-2">
                                     <div className="p-2 bg-teal-50 dark:bg-teal-900/30 text-teal-600 dark:text-teal-300 rounded-xl group-hover:rotate-12 transition-transform">
                                         {renderIcon(med.iconType)}
                                     </div>
                                     <span className="px-3 py-1 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 text-xs font-bold rounded-lg">{med.dosage}</span>
                                 </div>
                                 <h4 className="text-lg font-bold text-slate-800 dark:text-white mb-1">{med.name}</h4>
                                 <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">{med.frequency}</p>
                             </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-slate-500">No medications found in this analysis.</p>
                )}
          </div>

          {/* E. Schedule (Vertical List) */}
          <div className="md:col-span-1 lg:col-span-2 bg-white/60 dark:bg-slate-800/60 backdrop-blur-xl rounded-[2.5rem] p-8 border border-white/60 dark:border-slate-700">
               <div className="flex items-center gap-4 mb-6">
                   <span className="bg-purple-100 dark:bg-purple-900/40 text-purple-600 dark:text-purple-400 p-3 rounded-2xl">
                       <Clock size={24} />
                   </span>
                   <h3 className="text-2xl font-bold text-slate-800 dark:text-white">Schedule</h3>
               </div>
               <div className="space-y-6">
                    {facts.dosage_plan.map((item, idx) => (
                      <div key={idx} className="flex gap-4 group">
                        <div className="w-24 shrink-0 pt-1 text-right">
                             <div className="font-bold text-purple-600 dark:text-purple-400 text-lg whitespace-nowrap">{item.time}</div>
                        </div>
                        <div className="relative flex-1 pb-6 border-l-2 border-slate-200 dark:border-slate-600 pl-6 last:border-0 last:pb-0 border-dashed min-w-0">
                            <div className="absolute -left-[9px] top-2 w-4 h-4 rounded-full bg-slate-50 dark:bg-slate-800 border-4 border-slate-300 dark:border-slate-500 group-hover:border-purple-500 transition-colors" />
                            <h4 className="font-bold text-slate-800 dark:text-slate-200 text-lg truncate">{item.action}</h4>
                            {item.details && <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm font-medium line-clamp-2">{item.details}</p>}
                        </div>
                      </div>
                    ))}
                    {facts.dosage_plan.length === 0 && <p className="text-slate-500">No specific timing instructions.</p>}
               </div>
          </div>

          {/* F. Diet Advice (Modified - No Images) */}
          <div className="md:col-span-1 bg-white/60 dark:bg-slate-800/60 backdrop-blur-xl rounded-[2.5rem] p-6 shadow-sm border border-white/60 dark:border-slate-700 flex flex-col">
               <div className="flex items-center gap-3 mb-4 text-green-600 dark:text-green-400">
                  <Utensils size={24} />
                  <h3 className="font-bold text-lg text-slate-800 dark:text-white">Dietary Advice</h3>
              </div>
              {facts.dietary_advice && facts.dietary_advice.length > 0 ? (
                  <ul className="space-y-3 flex-1 mb-4">
                      {facts.dietary_advice.slice(0, 4).map((item, i) => (
                          <li key={i} className="flex items-start gap-2 text-sm font-medium text-slate-700 dark:text-slate-300">
                              <span className="text-green-500 mt-1">●</span>
                              {item}
                          </li>
                      ))}
                  </ul>
              ) : (
                  <p className="text-sm text-slate-500 italic">No specific dietary restrictions extracted.</p>
              )}
          </div>

           {/* G. Hydration Tracker (New Widget) */}
           <div className="md:col-span-1 bg-blue-50 dark:bg-blue-900/20 backdrop-blur-xl rounded-[2.5rem] p-6 shadow-sm border border-blue-100 dark:border-blue-900/50 flex flex-col items-center">
              <div className="flex items-center gap-2 mb-4 text-blue-500">
                  <GlassWater size={20} fill="currentColor" className="opacity-50" />
                  <h3 className="font-bold text-sm uppercase tracking-wider">Hydration</h3>
              </div>
              <div className="text-4xl font-extrabold text-blue-600 dark:text-blue-300 mb-2">{waterCount}/8</div>
              <p className="text-xs text-slate-500 mb-4">Glasses today</p>
              <div className="flex gap-2">
                  <button onClick={() => setWaterCount(Math.max(0, waterCount - 1))} className="w-8 h-8 rounded-full bg-white dark:bg-slate-700 flex items-center justify-center text-slate-500 hover:bg-slate-100">-</button>
                  <button onClick={() => setWaterCount(waterCount + 1)} className="w-12 h-8 rounded-full bg-blue-500 text-white flex items-center justify-center hover:bg-blue-600 shadow-lg shadow-blue-500/20">+</button>
              </div>
           </div>

           {/* H. Mood Check-in (New Widget) */}
           <div className="md:col-span-2 bg-white/60 dark:bg-slate-800/60 backdrop-blur-xl rounded-[2.5rem] p-6 shadow-sm border border-white/60 dark:border-slate-700">
                <h3 className="font-bold text-lg text-slate-800 dark:text-white mb-4">How do you feel?</h3>
                <div className="flex justify-between gap-2">
                    <button 
                        onClick={() => setMood('happy')}
                        className={`flex-1 p-3 rounded-2xl border transition-all flex flex-col items-center gap-2 ${mood === 'happy' ? 'bg-green-100 border-green-300 dark:bg-green-900/30 dark:border-green-800' : 'bg-slate-50 border-slate-200 dark:bg-slate-700/50 dark:border-slate-600 hover:bg-slate-100'}`}
                    >
                        <Smile className={`w-8 h-8 ${mood === 'happy' ? 'text-green-600' : 'text-slate-400'}`} />
                        <span className="text-xs font-bold text-slate-600 dark:text-slate-300">Great</span>
                    </button>
                    <button 
                        onClick={() => setMood('neutral')}
                        className={`flex-1 p-3 rounded-2xl border transition-all flex flex-col items-center gap-2 ${mood === 'neutral' ? 'bg-yellow-100 border-yellow-300 dark:bg-yellow-900/30 dark:border-yellow-800' : 'bg-slate-50 border-slate-200 dark:bg-slate-700/50 dark:border-slate-600 hover:bg-slate-100'}`}
                    >
                        <Meh className={`w-8 h-8 ${mood === 'neutral' ? 'text-yellow-600' : 'text-slate-400'}`} />
                        <span className="text-xs font-bold text-slate-600 dark:text-slate-300">Okay</span>
                    </button>
                    <button 
                         onClick={() => setMood('sad')}
                         className={`flex-1 p-3 rounded-2xl border transition-all flex flex-col items-center gap-2 ${mood === 'sad' ? 'bg-red-100 border-red-300 dark:bg-red-900/30 dark:border-red-800' : 'bg-slate-50 border-slate-200 dark:bg-slate-700/50 dark:border-slate-600 hover:bg-slate-100'}`}
                    >
                        <Frown className={`w-8 h-8 ${mood === 'sad' ? 'text-red-600' : 'text-slate-400'}`} />
                        <span className="text-xs font-bold text-slate-600 dark:text-slate-300">Not Good</span>
                    </button>
                </div>
           </div>

          {/* I. Next Steps / Tasks */}
          <div className="md:col-span-2 lg:col-span-4 bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-[2.5rem] p-8 border border-slate-200 dark:border-slate-700 shadow-sm">
               <h3 className="text-2xl font-bold text-slate-800 dark:text-white mb-6 flex items-center gap-2">
                   Action Items <span className="bg-slate-100 dark:bg-slate-700 text-sm px-3 py-1 rounded-full text-slate-500 dark:text-slate-300">{tasks.length}</span>
               </h3>
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                   {tasks.map((task, idx) => (
                       <div key={idx} className="flex items-start gap-4 p-5 bg-slate-50 dark:bg-slate-900/50 rounded-[2rem] border border-slate-100 dark:border-slate-700 hover:border-teal-300 dark:hover:border-teal-700 transition-colors group cursor-pointer">
                           <div className={`mt-1 w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 ${task.priority === 'high' ? 'border-red-400 bg-red-50 text-red-500' : 'border-slate-300 text-slate-300'}`}>
                               <Check size={14} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                           </div>
                           <div>
                               <p className="font-bold text-slate-800 dark:text-white text-lg leading-tight mb-2">{task.action}</p>
                               <p className="text-sm text-slate-500 dark:text-slate-400 leading-snug">{task.details}</p>
                               <span className={`inline-block mt-3 text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-lg ${task.priority === 'high' ? 'bg-red-100 text-red-600' : 'bg-slate-200 text-slate-600'}`}>
                                   {task.priority} Priority
                               </span>
                           </div>
                       </div>
                   ))}
               </div>
          </div>

          {/* J. Doctor Advice (Full Width Footer) */}
          <div className="md:col-span-3 lg:col-span-4 bg-indigo-600 text-white rounded-[2.5rem] p-10 relative overflow-hidden shadow-2xl shadow-indigo-900/20">
              <div className="absolute top-0 right-0 p-10 opacity-10">
                  <Stethoscope size={120} />
              </div>
              <div className="relative z-10 max-w-3xl">
                  <h3 className="text-3xl font-bold mb-4 flex items-center gap-3">
                      <Stethoscope size={32} /> Doctor's Note
                  </h3>
                  <p className="text-xl md:text-2xl font-medium leading-relaxed opacity-95 mb-8 italic">
                      "{facts.doctor_advice}"
                  </p>
                  <div className="flex flex-wrap gap-4">
                      {facts.follow_up && (
                          <div className="bg-white/10 backdrop-blur px-5 py-3 rounded-xl border border-white/20 flex items-center gap-3">
                              <Calendar size={20} className="text-indigo-200" />
                              <span className="font-bold">Follow-up: {facts.follow_up}</span>
                          </div>
                      )}
                  </div>
              </div>
          </div>
      </div>
      
      {/* 4. Agent Chat Section */}
      <div className="mt-12 pt-8 border-t border-slate-200 dark:border-slate-800/50">
          <div className="flex items-center gap-4 mb-6 px-2">
              <div className="bg-teal-500 text-white p-3 rounded-2xl shadow-lg shadow-teal-500/30">
                  <MessageSquare size={24} fill="currentColor" />
              </div>
              <div>
                  <h3 className="text-2xl font-bold text-slate-800 dark:text-white">Dr. Doodle Assistant</h3>
                  <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">Ask to book appointments, order meds, or explain details.</p>
              </div>
          </div>
          
          <AgentChat facts={facts} onAction={onAgentAction} />
      </div>

      {/* Medical Card Modal */}
      {showCardModal && (
        <MedicalCardModal facts={facts} onClose={() => setShowCardModal(false)} />
      )}
    </div>
  );
};

export default HealthDashboard;