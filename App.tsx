import React, { useState, useEffect } from 'react';
import { HealthPlanResponse, WalletData, AgentActionResult, DoctorContact } from './types';
import { analyzeMedicalInput } from './services/geminiService';
import InputArea from './components/InputArea';
import HealthDashboard from './components/HealthDashboard';
import HealthWallet from './components/HealthWallet';
import DoctorAvatar from './components/DoctorAvatar';
import ThreeBackground from './components/ThreeBackground';
import FloatingIcons from './components/FloatingIcons';
import { 
  HeartPulse, Clock, Menu, X, Moon, Sun, Camera, Mic, Wallet, 
  FileUp, Activity, ShieldCheck, Zap 
} from 'lucide-react';

const App: React.FC = () => {
  const [response, setResponse] = useState<HealthPlanResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<HealthPlanResponse[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  
  // Navigation State
  const [view, setView] = useState<'home' | 'wallet'>('home');
  
  // Wallet State with Dummy Data
  const [walletData, setWalletData] = useState<WalletData>({
    appointments: [
        { id: 'APT-1024', specialty: 'Dermatology', date: 'Oct 24, 2024 - 10:00 AM', reason: 'Skin Rash Checkup', doctorName: 'Dr. Sarah Jenkins' },
        { id: 'APT-1029', specialty: 'General Practice', date: 'Nov 02, 2024 - 02:30 PM', reason: 'Flu Shot Follow-up', doctorName: 'Dr. Emily Chen' }
    ],
    orders: [
        { id: 'ORD-5521', items: ['Amoxicillin 500mg', 'Ibuprofen'], total: '$14.50', status: 'shipped', date: 'Oct 15, 2024' },
        { id: 'ORD-5599', items: ['Vitamin D3', 'Omega-3'], total: '$28.99', status: 'delivered', date: 'Sep 30, 2024' }
    ],
    reminders: [
        { id: 'REM-01', medication: 'Lisinopril', time: '08:00 AM', frequency: 'Daily' },
        { id: 'REM-02', medication: 'Hydration', time: '02:00 PM', frequency: 'Daily' },
        { id: 'REM-03', medication: 'Metformin', time: '08:00 PM', frequency: 'Daily' }
    ],
    contacts: [
        { id: 'DOC-1', name: 'Dr. Sarah Jenkins', department: 'Dermatology', phone: '555-0123', hospital: 'City Skin Clinic', email: 'sarah.j@clinic.com' },
        { id: 'DOC-2', name: 'Dr. Emily Chen', department: 'General Practice', phone: '555-0199', hospital: 'Dr. Doodle HQ', email: 'e.chen@drdoodle.ai' },
        { id: 'DOC-3', name: 'Emergency', department: 'Urgent Care', phone: '911', hospital: 'General Hospital' }
    ]
  });

  // Dark mode state with system preference detection
  const [isDarkMode, setIsDarkMode] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('theme') === 'dark' || 
             (!localStorage.getItem('theme') && window.matchMedia('(prefers-color-scheme: dark)').matches);
    }
    return false;
  });

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDarkMode]);

  const toggleTheme = () => setIsDarkMode(!isDarkMode);

  const handleAnalysis = async (text: string, files: File[], language: string) => {
    setIsLoading(true);
    setError(null);
    setResponse(null);
    setView('home');

    try {
      const result = await analyzeMedicalInput(text, files, language);
      const resultWithMeta = {
          ...result,
          id: Date.now().toString(),
          createdAt: Date.now()
      };
      setResponse(resultWithMeta);
      setHistory(prev => [resultWithMeta, ...prev]);
    } catch (err: any) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleBack = () => {
    setResponse(null);
    setError(null);
  };

  const loadHistoryItem = (item: HealthPlanResponse) => {
      setResponse(item);
      setShowHistory(false);
      setView('home');
  };

  const handleAgentAction = (action: AgentActionResult) => {
    if (action.type === 'appointment') {
      setWalletData(prev => ({ ...prev, appointments: [...prev.appointments, action.data] }));
    } else if (action.type === 'order') {
      setWalletData(prev => ({ ...prev, orders: [...prev.orders, { ...action.data, status: 'processing' }] }));
    } else if (action.type === 'reminder') {
      setWalletData(prev => ({ ...prev, reminders: [...prev.reminders, action.data] }));
    }
  };

  const updateContacts = (contacts: DoctorContact[]) => {
      setWalletData(prev => ({ ...prev, contacts }));
  };

  const showInput = view === 'home' && !response && !isLoading;

  return (
    <div className={`min-h-screen text-slate-800 dark:text-slate-100 relative overflow-hidden font-nunito selection:bg-teal-200 selection:text-teal-900 transition-colors duration-500`}>
      
      {/* 3D Background & Floating Elements */}
      <ThreeBackground />
      <FloatingIcons />
      
      {/* Background Gradient Overlays */}
      <div className="fixed inset-0 overflow-hidden -z-20 pointer-events-none bg-gradient-to-b from-transparent to-slate-50/90 dark:to-slate-900/90">
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-10 dark:opacity-5 mix-blend-soft-light"></div>
      </div>

      {/* History Sidebar */}
      <div className={`fixed inset-y-0 left-0 w-80 bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl shadow-2xl z-[60] transform transition-transform duration-300 ease-in-out border-r border-slate-200 dark:border-slate-800 ${showHistory ? 'translate-x-0' : '-translate-x-full'}`}>
          <div className="p-6 h-full flex flex-col">
              <div className="flex justify-between items-center mb-8">
                  <h3 className="font-bold text-xl text-slate-800 dark:text-white flex items-center gap-2">
                    <Clock size={20} className="text-teal-500"/> Consultations
                  </h3>
                  <button onClick={() => setShowHistory(false)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors"><X size={20} className="text-slate-500 dark:text-slate-400" /></button>
              </div>
              <div className="flex-1 overflow-y-auto space-y-3 pr-2 custom-scrollbar">
                  {history.length === 0 ? (
                      <div className="text-center text-slate-400 mt-20 flex flex-col items-center">
                          <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mb-4">
                             <Clock size={24} className="opacity-40" />
                          </div>
                          <p className="text-sm font-medium">No history yet</p>
                      </div>
                  ) : (
                      history.map((item, idx) => (
                          <div 
                             key={item.id} 
                             onClick={() => loadHistoryItem(item)} 
                             className="p-4 bg-white dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-2xl shadow-sm hover:shadow-lg hover:shadow-teal-500/10 hover:border-teal-300 dark:hover:border-teal-700 transition-all cursor-pointer group animate-slide-up"
                             style={{ animationDelay: `${idx * 50}ms` }}
                          >
                              <div className="flex justify-between items-center mb-2">
                                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{new Date(item.createdAt || Date.now()).toLocaleDateString()}</span>
                                  <span className="w-2 h-2 rounded-full bg-teal-400 group-hover:animate-pulse"></span>
                              </div>
                              <h4 className="font-bold text-slate-700 dark:text-slate-200 group-hover:text-teal-600 dark:group-hover:text-teal-400 line-clamp-2 text-sm leading-snug">{item.facts.summary}</h4>
                          </div>
                      ))
                  )}
              </div>
          </div>
      </div>
      
      {showHistory && (
        <div onClick={() => setShowHistory(false)} className="fixed inset-0 bg-black/20 dark:bg-black/60 backdrop-blur-sm z-50 transition-opacity" />
      )}

      {/* Main Header */}
      <header className={`fixed top-0 left-0 right-0 z-40 px-6 py-6 transition-all duration-500 transform ${(!showInput && view === 'home' && !response) ? '-translate-y-full opacity-0 pointer-events-none' : 'translate-y-0 opacity-100'}`}>
        <div className="max-w-7xl mx-auto flex justify-between items-center bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl rounded-full px-6 py-3 border border-white/50 dark:border-slate-700 shadow-lg hover:shadow-xl transition-shadow">
            <div className="flex items-center gap-4">
                <button 
                    onClick={() => setShowHistory(true)} 
                    className="p-2 -ml-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors text-slate-600 dark:text-slate-300 active:scale-95"
                    aria-label="History"
                >
                    <Menu size={24} />
                </button>
                <div 
                    className="inline-flex items-center gap-3 cursor-pointer group" 
                    onClick={() => {
                        setView('home');
                        setResponse(null);
                    }}
                >
                    <div className="bg-gradient-to-tr from-teal-500 to-blue-500 p-2.5 rounded-2xl text-white shadow-lg shadow-teal-500/20 group-hover:rotate-6 transition-transform">
                        <HeartPulse size={22} fill="currentColor" />
                    </div>
                    <h1 className="text-2xl font-extrabold tracking-tight text-slate-800 dark:text-white group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-teal-600 group-hover:to-blue-600 transition-all hidden sm:block">
                        Dr. Doodle
                    </h1>
                </div>
            </div>
            
            <div className="flex items-center gap-2">
                <button 
                    onClick={() => setView(view === 'home' ? 'wallet' : 'home')}
                    className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all font-bold text-sm ${
                        view === 'wallet' 
                        ? 'bg-teal-500 text-white shadow-lg shadow-teal-500/30' 
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                >
                    <Wallet size={18} />
                    <span className="hidden sm:inline">My Wallet</span>
                </button>

                <button 
                    onClick={toggleTheme} 
                    className="p-2.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-yellow-400 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all focus:outline-none focus:ring-2 focus:ring-teal-500/50 active:scale-90"
                    aria-label="Toggle Dark Mode"
                >
                    {isDarkMode ? <Sun size={20} fill="currentColor" /> : <Moon size={20} fill="currentColor" />}
                </button>
            </div>
        </div>
      </header>

      {/* Content Container */}
      <main className={`w-full min-h-screen flex flex-col relative z-0 transition-all duration-500 pt-32 pb-32`}>
        
        {/* VIEW: HOME */}
        {view === 'home' && (
           <>
              {/* Landing Page UI */}
              {!response && !isLoading && (
                  <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 animate-slide-up">
                      
                      {/* Top Grid: Hero & Avatar */}
                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8 items-center">
                          
                          {/* Left Hero Text */}
                          <div className="lg:col-span-7 flex flex-col justify-center text-left py-8">
                              <div className="inline-flex items-center gap-2 px-3 py-1 bg-teal-100 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300 rounded-full text-xs font-bold w-fit mb-6 animate-pulse-soft">
                                  <Zap size={14} fill="currentColor" /> Your Personal Health Companion
                              </div>
                              <h2 className="text-5xl md:text-7xl font-extrabold text-slate-900 dark:text-white mb-6 leading-tight tracking-tight">
                                  Hi, I'm <br className="hidden md:block" />
                                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-500 to-blue-600 dark:from-teal-400 dark:to-blue-400">Dr. Doodle.</span>
                              </h2>
                              <h3 className="text-2xl font-bold text-slate-700 dark:text-slate-200 mb-4">
                                  Your Health, Simplified.
                              </h3>
                              <p className="text-xl text-slate-600 dark:text-slate-300 mb-8 font-medium max-w-xl leading-relaxed">
                                  I can simplify prescriptions, analyze lab reports, or just listen. Upload your data or start chatting below.
                              </p>
                              <div className="flex gap-4">
                                  <div className="flex -space-x-3">
                                      {[1,2,3].map(i => (
                                          <div key={i} className="w-10 h-10 rounded-full border-2 border-white dark:border-slate-800 bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-xs font-bold text-slate-500">
                                              {i === 3 ? '1k+' : <UserIcon i={i} />}
                                          </div>
                                      ))}
                                  </div>
                                  <div className="text-sm font-bold text-slate-500 dark:text-slate-400 flex items-center gap-1">
                                      Trusted by 10,000+ users
                                  </div>
                              </div>
                          </div>

                          {/* Right Avatar & Status */}
                          <div className="lg:col-span-5 relative flex items-center justify-center h-[400px] lg:h-auto">
                               <div className="relative z-10 scale-125 lg:scale-150 transform transition-transform hover:scale-[1.6]">
                                   <DoctorAvatar size="xl" expression="happy" />
                               </div>
                               
                               {/* Floating Widgets around Avatar */}
                               <div className="absolute top-10 right-0 bg-white/80 dark:bg-slate-800/80 backdrop-blur p-4 rounded-2xl shadow-xl animate-float-delayed border border-white/40 dark:border-slate-600">
                                   <div className="flex items-center gap-3">
                                       <div className="p-2 bg-green-100 dark:bg-green-900/40 rounded-full text-green-600">
                                           <Activity size={20} />
                                       </div>
                                       <div>
                                           <p className="text-xs font-bold text-slate-400 uppercase">System</p>
                                           <p className="text-sm font-bold text-slate-800 dark:text-white">Active & Ready</p>
                                       </div>
                                   </div>
                               </div>

                               <div className="absolute bottom-10 left-0 bg-white/80 dark:bg-slate-800/80 backdrop-blur p-4 rounded-2xl shadow-xl animate-float border border-white/40 dark:border-slate-600">
                                   <div className="flex items-center gap-3">
                                       <div className="p-2 bg-blue-100 dark:bg-blue-900/40 rounded-full text-blue-600">
                                           <ShieldCheck size={20} />
                                       </div>
                                       <div>
                                           <p className="text-xs font-bold text-slate-400 uppercase">Privacy</p>
                                           <p className="text-sm font-bold text-slate-800 dark:text-white">Encrypted</p>
                                       </div>
                                   </div>
                               </div>
                          </div>
                      </div>

                      {/* Bottom Grid: Feature Cards (Bento Style) */}
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-24">
                          
                          {/* Card 1: Camera */}
                          <div className="bg-white/60 dark:bg-slate-800/60 backdrop-blur-xl p-6 rounded-[2rem] border border-white/50 dark:border-slate-700 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all group cursor-pointer relative overflow-hidden">
                              <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/10 rounded-bl-full -mr-6 -mt-6 transition-transform group-hover:scale-110"></div>
                              <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                                  <Camera size={24} />
                              </div>
                              <h3 className="font-bold text-slate-800 dark:text-white text-lg">Visual Analysis</h3>
                              <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 font-medium">Identify pills, skin issues, or reports.</p>
                          </div>

                          {/* Card 2: Mic */}
                          <div className="bg-white/60 dark:bg-slate-800/60 backdrop-blur-xl p-6 rounded-[2rem] border border-white/50 dark:border-slate-700 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all group cursor-pointer relative overflow-hidden">
                              <div className="absolute top-0 right-0 w-24 h-24 bg-teal-500/10 rounded-bl-full -mr-6 -mt-6 transition-transform group-hover:scale-110"></div>
                              <div className="w-12 h-12 bg-teal-100 dark:bg-teal-900/30 text-teal-600 dark:text-teal-400 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                                  <Mic size={24} />
                              </div>
                              <h3 className="font-bold text-slate-800 dark:text-white text-lg">Voice Consult</h3>
                              <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 font-medium">Record doctor visits or ask questions.</p>
                          </div>

                          {/* Card 3: Upload */}
                          <div className="bg-white/60 dark:bg-slate-800/60 backdrop-blur-xl p-6 rounded-[2rem] border border-white/50 dark:border-slate-700 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all group cursor-pointer relative overflow-hidden">
                              <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/10 rounded-bl-full -mr-6 -mt-6 transition-transform group-hover:scale-110"></div>
                              <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                                  <FileUp size={24} />
                              </div>
                              <h3 className="font-bold text-slate-800 dark:text-white text-lg">Report Summary</h3>
                              <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 font-medium">Upload PDF lab results for instant breakdown.</p>
                          </div>

                          {/* Card 4: Tips/Promo */}
                          <div className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white p-6 rounded-[2rem] shadow-lg shadow-indigo-500/30 hover:shadow-xl hover:-translate-y-1 transition-all relative overflow-hidden">
                              <div className="absolute top-0 right-0 p-4 opacity-20">
                                  <Activity size={64} />
                              </div>
                              <h3 className="font-bold text-xl mb-2">Daily Health Tip</h3>
                              <p className="text-sm opacity-90 font-medium">"Stay hydrated! Drinking water boosts energy and skin health."</p>
                              <div className="mt-4 pt-4 border-t border-white/20 flex items-center gap-2 text-xs font-bold uppercase tracking-wider">
                                  Updated Just Now
                              </div>
                          </div>
                      </div>
                  </div>
              )}

              {/* Loading State */}
              {isLoading && (
                <div className="flex flex-col items-center justify-center mt-20 animate-in fade-in zoom-in-95 duration-500">
                  <div className="mb-8 scale-110">
                      <DoctorAvatar size="lg" expression="thinking" />
                  </div>
                  <div className="relative w-64 h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden mb-8">
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-teal-400 to-transparent w-full animate-[shimmer_1.5s_infinite_linear] opacity-80" />
                  </div>
                  <p className="text-3xl font-extrabold text-slate-700 dark:text-slate-200 tracking-tight animate-pulse">Analyzing...</p>
                  <p className="text-slate-400 dark:text-slate-500 font-medium mt-2">Dr. Doodle is reviewing your data</p>
                </div>
              )}

              {/* Error State */}
              {error && (
                <div className="max-w-lg mx-auto mt-10 bg-white/90 dark:bg-slate-800/90 backdrop-blur p-8 rounded-[2.5rem] border border-red-100 dark:border-red-900/50 text-center shadow-2xl shadow-red-500/10 animate-slide-up">
                  <div className="inline-block p-4 bg-red-50 dark:bg-red-900/30 rounded-full mb-4 animate-bounce">
                      <span className="text-3xl">⚠️</span>
                  </div>
                  <h3 className="font-bold text-2xl mt-2 mb-3 text-slate-800 dark:text-white">Oops!</h3>
                  <p className="mb-8 text-slate-600 dark:text-slate-300 leading-relaxed font-medium">{error}</p>
                  <button 
                      onClick={() => { setError(null); setResponse(null); }}
                      className="px-8 py-3 bg-red-500 hover:bg-red-600 text-white rounded-full text-sm font-bold shadow-lg shadow-red-500/30 transition-all hover:scale-105 active:scale-95"
                  >
                      Try Again
                  </button>
                </div>
              )}

              {/* Results Dashboard */}
              {response && !isLoading && (
                <HealthDashboard 
                  data={response} 
                  onBack={handleBack} 
                  onAgentAction={handleAgentAction}
                />
              )}
           </>
        )}

        {/* VIEW: WALLET */}
        {view === 'wallet' && (
           <HealthWallet 
             data={walletData} 
             onUpdateContacts={updateContacts} 
             onBack={() => setView('home')} 
           />
        )}
      </main>

      {/* Input area hides when not in main view */}
      <InputArea onAnalyze={handleAnalysis} isAnalyzing={isLoading} visible={showInput} />
    </div>
  );
};

// Helper for dummy users
const UserIcon = ({i}: {i: number}) => {
    return (
        <svg viewBox="0 0 24 24" fill="none" className="w-6 h-6" stroke="currentColor" strokeWidth="2">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
            <circle cx="12" cy="7" r="4" />
        </svg>
    )
}

export default App;