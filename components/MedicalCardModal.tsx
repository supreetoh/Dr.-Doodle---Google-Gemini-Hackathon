import React, { useEffect, useRef, useState } from 'react';
import { X, Download, ShieldCheck, CreditCard } from 'lucide-react';
import { MedicalFacts } from '../types';

interface MedicalCardModalProps {
  facts: MedicalFacts;
  onClose: () => void;
}

const MedicalCardModal: React.FC<MedicalCardModalProps> = ({ facts, onClose }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [imageUrl, setImageUrl] = useState<string>('');

  useEffect(() => {
    if (canvasRef.current) {
      drawCard(canvasRef.current, facts);
      setImageUrl(canvasRef.current.toDataURL('image/png'));
    }
  }, [facts]);

  const drawCard = (canvas: HTMLCanvasElement, data: MedicalFacts) => {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // High resolution for crisp text
    const scale = 2;
    const width = 600 * scale;
    const height = 380 * scale;
    canvas.width = width;
    canvas.height = height;
    
    // Style props set via className now to allow resizing
    
    ctx.scale(scale, scale);

    const w = 600;
    const h = 380;
    const padding = 30;

    // 1. Background Gradient
    const gradient = ctx.createLinearGradient(0, 0, w, h);
    gradient.addColorStop(0, '#0f172a'); // Slate 900
    gradient.addColorStop(1, '#1e293b'); // Slate 800
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.roundRect(0, 0, w, h, 20);
    ctx.fill();

    // 2. Decor Elements
    // Teal accent top right
    const accentGrad = ctx.createLinearGradient(400, 0, 600, 200);
    accentGrad.addColorStop(0, '#14b8a6');
    accentGrad.addColorStop(1, '#0d9488');
    ctx.fillStyle = accentGrad;
    ctx.beginPath();
    ctx.arc(550, 50, 150, 0, Math.PI * 2);
    ctx.fill();

    // Semi-transparent overlay for readability
    ctx.fillStyle = 'rgba(15, 23, 42, 0.5)'; // Dark overlay over the circle
    ctx.beginPath();
    ctx.roundRect(0, 0, w, h, 20);
    ctx.fill();

    // Border
    ctx.strokeStyle = 'rgba(255,255,255,0.1)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(1, 1, w-2, h-2, 20);
    ctx.stroke();

    // 3. Header
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 24px Inter, sans-serif';
    ctx.fillText('MediVoice Health ID', padding, 50);

    ctx.fillStyle = '#14b8a6'; // Teal
    ctx.font = 'bold 12px Inter, sans-serif';
    ctx.fillText('OFFLINE MEDICAL RECORD', padding, 70);

    const dateStr = new Date().toLocaleDateString();
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.font = '12px Inter, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`Generated: ${dateStr}`, w - padding, 50);
    ctx.textAlign = 'left';

    // 4. Content Sections

    // Summary
    let currentY = 110;
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.font = 'bold 14px Inter, sans-serif';
    ctx.fillText('LATEST SUMMARY', padding, currentY);
    
    currentY += 20;
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.font = '13px Inter, sans-serif';
    wrapText(ctx, data.summary, padding, currentY, w - padding * 2, 18, 3); // Max 3 lines

    // Medications
    currentY = 190;
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.font = 'bold 14px Inter, sans-serif';
    ctx.fillText('MEDICATIONS', padding, currentY);

    currentY += 25;
    const meds = data.medications.slice(0, 4); // Show top 4
    meds.forEach((med, i) => {
        // Pill Box
        const pillX = padding + (i % 2) * 270;
        const pillY = currentY + Math.floor(i / 2) * 45;
        
        ctx.fillStyle = 'rgba(255,255,255,0.05)';
        ctx.beginPath();
        ctx.roundRect(pillX, pillY, 260, 35, 8);
        ctx.fill();

        ctx.fillStyle = '#fff';
        ctx.font = 'bold 13px Inter, sans-serif';
        ctx.fillText(med.name, pillX + 10, pillY + 22);

        ctx.fillStyle = '#94a3b8'; // Slate 400
        ctx.font = '11px Inter, sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText(med.dosage, pillX + 250, pillY + 22);
        ctx.textAlign = 'left';
    });

    // Warnings
    const warnY = 300;
    if (data.warnings.length > 0) {
        ctx.fillStyle = 'rgba(239, 68, 68, 0.15)'; // Red bg
        ctx.beginPath();
        ctx.roundRect(padding, warnY, w - padding * 2, 45, 8);
        ctx.fill();
        ctx.strokeStyle = 'rgba(239, 68, 68, 0.3)';
        ctx.stroke();

        ctx.fillStyle = '#fca5a5'; // Red text
        ctx.font = 'bold 12px Inter, sans-serif';
        const warnText = '⚠️ WARNINGS: ' + data.warnings.join(', ');
        // Wrap warning text logic
        wrapText(ctx, warnText, padding + 15, warnY + 20, w - padding * 2 - 20, 16, 2);
    } else {
        // Doctor Advice if no warnings
        const adviceY = 300;
        ctx.fillStyle = 'rgba(255,255,255,0.6)';
        ctx.font = 'italic 12px Inter, sans-serif';
        wrapText(ctx, `"${data.doctor_advice}"`, padding, adviceY + 20, w - padding * 2, 16, 2);
    }

    // 5. Footer Logo
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    ctx.font = '10px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Powered by Gemini 3 Pro • Dr. Doodle Assistant', w / 2, h - 15);
  };

  const wrapText = (ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxWidth: number, lineHeight: number, maxLines: number) => {
    const words = text.split(' ');
    let line = '';
    let linesDrawn = 0;

    for (let n = 0; n < words.length; n++) {
      const testLine = line + words[n] + ' ';
      const metrics = ctx.measureText(testLine);
      const testWidth = metrics.width;
      
      if (testWidth > maxWidth && n > 0) {
        ctx.fillText(line, x, y);
        line = words[n] + ' ';
        y += lineHeight;
        linesDrawn++;
        if(linesDrawn >= maxLines) {
            ctx.fillText(line.trim() + '...', x, y);
            return;
        }
      } else {
        line = testLine;
      }
    }
    ctx.fillText(line, x, y);
  };

  const handleDownload = () => {
    const link = document.createElement('a');
    link.download = `MediVoice-Card-${Date.now()}.png`;
    link.href = imageUrl;
    link.click();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden border border-slate-200 dark:border-slate-700 animate-in zoom-in-95 duration-200 relative flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50/50 dark:bg-slate-900/50">
            <div className="flex items-center gap-3">
                <div className="bg-teal-100 dark:bg-teal-900/50 p-2 rounded-xl text-teal-600 dark:text-teal-400">
                    <ShieldCheck size={24} />
                </div>
                <div>
                    <h3 className="text-xl font-bold text-slate-800 dark:text-white">Medical ID Card</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Offline snapshot of your current plan</p>
                </div>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-full transition-colors">
                <X size={24} className="text-slate-500" />
            </button>
        </div>

        {/* Preview Area */}
        <div className="p-4 sm:p-8 bg-slate-100 dark:bg-slate-950 flex flex-col items-center justify-center gap-6 overflow-y-auto">
            <div className="relative shadow-2xl rounded-[20px] overflow-hidden group transform hover:scale-[1.01] transition-transform duration-300 w-full max-w-[600px]">
                {/* Hidden Canvas for generation */}
                <canvas ref={canvasRef} className="hidden" />
                {/* Visible Image */}
                {imageUrl && <img src={imageUrl} alt="Medical Card Preview" className="w-full h-auto rounded-[20px]" />}
                
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors pointer-events-none rounded-[20px]" />
            </div>

            <p className="text-xs text-slate-500 text-center max-w-md">
                This card contains a summary of your latest visit analysis, medications, and warnings. Keep it on your phone for quick offline access.
            </p>
        </div>

        {/* Footer Actions */}
        <div className="p-6 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3 bg-white dark:bg-slate-900">
            <button 
                onClick={onClose}
                className="px-6 py-3 rounded-full font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
                Close
            </button>
            <button 
                onClick={handleDownload}
                className="px-6 py-3 rounded-full font-bold text-white bg-gradient-to-r from-teal-500 to-teal-600 hover:shadow-lg hover:shadow-teal-500/30 active:scale-95 transition-all flex items-center gap-2"
            >
                <Download size={18} />
                Download Card
            </button>
        </div>

      </div>
    </div>
  );
};

export default MedicalCardModal;