import React, { useState, useRef } from 'react';
import { Mic, Send, X, Paperclip, StopCircle, Globe, Sparkles } from 'lucide-react';

interface InputAreaProps {
  onAnalyze: (text: string, files: File[], language: string) => void;
  isAnalyzing: boolean;
  visible?: boolean;
}

const LANGUAGES = [
  "English", "Spanish", "French", "Hindi", "German", "Chinese", "Japanese", "Portuguese", "Arabic"
];

const QUICK_PROMPTS = [
  "💊 Explain prescription",
  "🩺 Doctor visit summary",
  "🩸 Analyze lab results",
  "👶 Pediatric advice"
];

const InputArea: React.FC<InputAreaProps> = ({ onAnalyze, isAnalyzing, visible = true }) => {
  const [text, setText] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState("English");
  const [showLangMenu, setShowLangMenu] = useState(false);
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFiles((prev) => [...prev, ...Array.from(e.target.files!)]);
    }
  };

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const audioFile = new File([audioBlob], `voice_record_${Date.now()}.webm`, { type: 'audio/webm' });
        setFiles((prev) => [...prev, audioFile]);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      console.error("Error accessing microphone:", err);
      alert("Could not access microphone.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleSubmit = () => {
    if ((!text.trim() && files.length === 0) || isAnalyzing) return;
    onAnalyze(text, files, selectedLanguage);
    setText('');
    setFiles([]);
  };

  return (
    <div className={`fixed bottom-0 left-0 right-0 p-4 z-50 pointer-events-none flex flex-col items-center transition-transform duration-500 ease-in-out ${visible ? 'translate-y-0' : 'translate-y-[150%]'}`}>
      <div className="w-full max-w-3xl pointer-events-auto transition-all duration-300">
        
        {/* Quick Prompts (Hidden if input active) */}
        <div className={`flex gap-2 mb-4 overflow-x-auto pb-2 scrollbar-hide justify-center transition-all duration-300 ease-out ${files.length > 0 || text.length > 0 ? 'opacity-0 translate-y-4 pointer-events-none scale-95' : 'opacity-100 translate-y-0 scale-100'}`}>
          {QUICK_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              onClick={() => setText(prompt)}
              className="flex-shrink-0 bg-white/70 dark:bg-slate-800/70 backdrop-blur-md border border-white/50 dark:border-slate-600 shadow-sm px-5 py-2.5 rounded-full text-xs font-bold text-slate-600 dark:text-slate-200 hover:bg-teal-50 dark:hover:bg-teal-900/30 hover:text-teal-700 dark:hover:text-teal-300 hover:border-teal-200 dark:hover:border-teal-700 transition-all transform hover:-translate-y-1 hover:shadow-md active:scale-95"
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Main Input Bar */}
        <div className={`bg-white/80 dark:bg-slate-900/90 backdrop-blur-2xl rounded-[2.5rem] shadow-2xl dark:shadow-black/60 p-2 pl-5 border border-white/60 dark:border-slate-700 ring-1 ring-slate-900/5 dark:ring-white/10 transition-all duration-300 ${isAnalyzing ? 'opacity-90 scale-[0.98]' : 'hover:shadow-teal-500/10 focus-within:ring-teal-500/40 focus-within:shadow-teal-500/20'}`}>
          
          {/* File Previews */}
          {files.length > 0 && (
            <div className="flex flex-wrap gap-2 px-1 pb-3 pt-2 border-b border-slate-200/50 dark:border-slate-700/50 mb-1">
              {files.map((file, idx) => (
                <div key={idx} className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-xl text-xs text-slate-700 dark:text-slate-300 animate-in zoom-in-50 duration-200 border border-slate-200 dark:border-slate-600 shadow-sm">
                  <span className="truncate max-w-[150px] font-medium">{file.name}</span>
                  <button onClick={() => removeFile(idx)} className="text-slate-400 hover:text-red-500 hover:bg-white dark:hover:bg-slate-700 rounded-full p-0.5 transition-colors">
                    <X size={12} />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="flex items-end gap-2">
            
            {/* Attachment */}
            <button
              onClick={() => fileInputRef.current?.click()}
              className="p-3 text-slate-500 dark:text-slate-400 hover:text-teal-600 dark:hover:text-teal-400 transition-all hover:bg-teal-50 dark:hover:bg-teal-900/30 rounded-full group active:scale-90"
              title="Add files"
            >
              <Paperclip size={22} className="group-hover:rotate-12 transition-transform" />
            </button>
            <input
              type="file"
              ref={fileInputRef}
              className="hidden"
              multiple
              accept="image/*,audio/*,video/*"
              onChange={handleFileChange}
            />

            {/* Text Input */}
            <div className="flex-1 min-h-[52px] flex items-center py-2">
                <textarea
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="Type symptoms, paste report, or ask Dr. Doodle..."
                    className="w-full bg-transparent outline-none text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 resize-none h-6 max-h-32 text-base leading-6"
                    rows={1}
                    style={{ height: 'auto', minHeight: '24px' }}
                    onInput={(e) => {
                        const target = e.target as HTMLTextAreaElement;
                        target.style.height = 'auto';
                        target.style.height = `${target.scrollHeight}px`;
                    }}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            handleSubmit();
                        }
                    }}
                />
            </div>

            {/* Language Selector */}
            <div className="relative">
                <button 
                    onClick={() => setShowLangMenu(!showLangMenu)}
                    className={`p-3 transition-all rounded-full active:scale-95 ${showLangMenu ? 'text-indigo-600 bg-indigo-50 dark:text-indigo-400 dark:bg-indigo-900/30' : 'text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/30'}`}
                    title="Change Language"
                >
                    <Globe size={22} />
                </button>
                {showLangMenu && (
                    <div className="absolute bottom-full mb-4 right-0 bg-white/90 dark:bg-slate-800/90 backdrop-blur-xl rounded-2xl shadow-xl border border-slate-100 dark:border-slate-700 p-2 min-w-[160px] animate-in slide-in-from-bottom-2 fade-in z-50">
                        <div className="text-[10px] font-bold text-slate-400 dark:text-slate-500 px-3 py-2 uppercase tracking-wider border-b border-slate-100 dark:border-slate-700 mb-1">Output Language</div>
                        <div className="max-h-48 overflow-y-auto custom-scrollbar">
                        {LANGUAGES.map(lang => (
                            <button
                                key={lang}
                                onClick={() => { setSelectedLanguage(lang); setShowLangMenu(false); }}
                                className={`w-full text-left px-3 py-2 rounded-xl text-sm font-medium transition-colors ${selectedLanguage === lang ? 'bg-indigo-50 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'}`}
                            >
                                {lang}
                            </button>
                        ))}
                        </div>
                    </div>
                )}
            </div>

            {/* Action Button */}
            {isRecording ? (
              <button
                onClick={stopRecording}
                className="p-3 m-1 text-red-500 bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/40 rounded-full animate-pulse transition-all shadow-lg shadow-red-500/20 active:scale-95"
              >
                <StopCircle size={24} />
              </button>
            ) : (
                text || files.length > 0 ? (
                     <button
                        onClick={handleSubmit}
                        disabled={isAnalyzing}
                        className={`p-3 m-1 rounded-full text-white shadow-lg transition-all transform hover:scale-105 active:scale-95 ${
                            isAnalyzing ? 'bg-slate-400 cursor-not-allowed' : 'bg-gradient-to-r from-teal-500 to-blue-600 shadow-teal-500/30 hover:shadow-teal-500/40'
                        }`}
                    >
                        {isAnalyzing ? (
                             <Sparkles size={24} className="animate-spin" />
                        ) : (
                             <Send size={24} fill="currentColor" />
                        )}
                    </button>
                ) : (
                    <button
                        onClick={startRecording}
                        className="p-3 m-1 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-full transition-all active:scale-95 group"
                    >
                        <Mic size={24} className="group-hover:scale-110 transition-transform" />
                    </button>
                )
            )}
          </div>
        </div>
        
        {/* Footer Text */}
        <div className="text-center mt-3 opacity-0 animate-in fade-in duration-700 delay-300">
           <p className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">
              MediVoice (Gemini 3 Pro) can make mistakes. Always verify medical info.
           </p>
        </div>
      </div>
    </div>
  );
};

export default InputArea;