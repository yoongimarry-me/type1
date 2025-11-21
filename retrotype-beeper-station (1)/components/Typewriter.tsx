import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trash2, Power, Printer, Share2 } from 'lucide-react';
import { polishText } from '../services/geminiService';
import { ProcessState } from '../types';

interface TypewriterProps {
  onPrint: (text: string, theme: 'classic' | 'urgent' | 'love') => void;
}

export const Typewriter: React.FC<TypewriterProps> = ({ onPrint }) => {
  const [input, setInput] = useState('');
  const [state, setState] = useState<ProcessState>(ProcessState.IDLE);
  const [theme, setTheme] = useState<'classic' | 'urgent' | 'love'>('classic');
  const [isOn, setIsOn] = useState(true);
  const [systemMessage, setSystemMessage] = useState<string | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  // Sound synthesis function
  const playSound = (type: 'key' | 'print' | 'beep' | 'startup') => {
    if (!isOn && type !== 'startup') return;
    if (!audioCtxRef.current) return;

    const ctx = audioCtxRef.current;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.connect(gain);
    gain.connect(ctx.destination);

    const now = ctx.currentTime;

    switch (type) {
      case 'key':
        osc.type = 'square';
        osc.frequency.setValueAtTime(200 + Math.random() * 50, now);
        osc.frequency.exponentialRampToValueAtTime(50, now + 0.05);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.05);
        osc.start(now);
        osc.stop(now + 0.05);
        break;
      case 'beep':
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1200, now);
        osc.frequency.setValueAtTime(0, now + 0.1);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.linearRampToValueAtTime(0, now + 0.1);
        osc.start(now);
        osc.stop(now + 0.1);
        break;
      case 'print':
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(100, now);
        gain.gain.setValueAtTime(0.05, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
        osc.start(now);
        osc.stop(now + 0.3);
        break;
    }
  };

  useEffect(() => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }

    // Check for URL parameters on load to pre-fill content
    const params = new URLSearchParams(window.location.search);
    const sharedMsg = params.get('msg');
    if (sharedMsg) {
        setInput(decodeURIComponent(sharedMsg));
        showSystemMessage("INCOMING MSG...");
        // Optional: Auto play a beep sound
        setTimeout(() => playSound('beep'), 500);
    }
  }, []);

  const showSystemMessage = (msg: string) => {
    setSystemMessage(msg);
    setTimeout(() => setSystemMessage(null), 3000);
  };

  const handleShare = async () => {
    if (!input.trim()) {
        showSystemMessage("EMPTY BUFFER");
        return;
    }
    
    const url = new URL(window.location.href);
    url.searchParams.set('msg', input); // No need to encode here, URL object handles it
    const shareUrl = url.toString();
    
    // Try Native Mobile Share first
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Moto-Fix 3000 Message',
          text: 'I sent you a retro message:',
          url: shareUrl,
        });
        showSystemMessage(">> SENT <<");
      } catch (err) {
        console.log('Share cancelled or failed', err);
      }
    } else {
      // Fallback to Clipboard
      navigator.clipboard.writeText(shareUrl).then(() => {
          showSystemMessage(">> LINK COPIED <<");
          playSound('beep');
      }).catch(() => {
          showSystemMessage("COPY FAILED");
      });
    }
  };

  const handleEnhance = async (style: 'retro' | 'poetic' | 'concise') => {
    if (!input.trim() || !isOn) return;
    playSound('beep');
    setState(ProcessState.PROCESSING);
    setSystemMessage("AI PROCESSING...");
    
    const polished = await polishText(input, style);
    setInput(polished);
    setState(ProcessState.IDLE);
    setSystemMessage("BUFFER UPDATED");
    playSound('beep');
  };

  const handlePrint = () => {
    if (!input.trim() || !isOn) return;
    playSound('print');
    setState(ProcessState.PRINTING);
    onPrint(input, theme);
    // input remains, allowing multiple prints or sharing
    showSystemMessage("PRINTING...");
    setTimeout(() => setState(ProcessState.IDLE), 1000);
  };

  // 3D Key Component
  const Key = ({ char, span = 1, onClick, color = 'gray' }: any) => (
    <motion.button
      whileTap={{ y: 4, scale: 0.98 }}
      onClick={() => {
        playSound('key');
        onClick && onClick();
      }}
      className={`
        relative group
        ${span === 2 ? 'col-span-2' : 'col-span-1'}
        h-12 sm:h-14 rounded-md transition-all duration-75
        focus:outline-none
        touch-manipulation
      `}
    >
      {/* Key Side (Depth) */}
      <div className={`
        absolute inset-0 top-2 rounded-md
        ${color === 'blue' ? 'bg-blue-900' : 
          color === 'yellow' ? 'bg-yellow-700' : 
          color === 'red' ? 'bg-red-900' : 'bg-stone-800'}
      `}></div>
      
      {/* Key Top */}
      <div className={`
        absolute inset-0 bottom-1 rounded-md border-b-4 border-black/20
        flex items-center justify-center
        shadow-[0_4px_0_rgba(0,0,0,0.3)]
        group-active:translate-y-1 group-active:shadow-none group-active:bottom-0
        ${color === 'blue' ? 'bg-moto-blue text-white' : 
          color === 'yellow' ? 'bg-moto-yellow text-stone-900' : 
          color === 'red' ? 'bg-red-700 text-white' : 'bg-stone-700 text-stone-200'}
      `}>
        <span className="font-mono font-bold text-sm sm:text-base">{char}</span>
      </div>
    </motion.button>
  );

  return (
    <div className="relative perspective-1000 transform scale-75 sm:scale-90 md:scale-100 origin-top transition-transform duration-300">
      {/* Main Chassis */}
      <div 
        className="
          relative w-[350px] sm:w-[600px] bg-stone-800 rounded-xl p-4 sm:p-8 
          shadow-[0_20px_50px_rgba(0,0,0,0.5),0_10px_0_#1c1917]
          border-t border-white/10
        "
        style={{ transform: 'rotateX(5deg)' }}
      >
        {/* Top Label */}
        <div className="absolute top-3 left-1/2 -translate-x-1/2 flex items-center gap-2 opacity-80">
             <div className="w-24 h-1 bg-moto-yellow"></div>
             <span className="text-[10px] font-bold tracking-widest text-stone-400">MOTO-FIX 3000</span>
             <div className="w-24 h-1 bg-moto-yellow"></div>
        </div>

        {/* Screen Housing - Deeply Recessed */}
        <div className="bg-stone-900 rounded-lg p-1 shadow-retro-inset mb-6 mt-4 border-b border-white/5">
          <div className={`
            h-32 sm:h-40 w-full rounded border-4 border-black relative overflow-hidden transition-colors duration-500
            ${isOn ? 'bg-retro-screen' : 'bg-[#1a201a]'}
          `}>
             {/* Screen Reflection */}
            <div className="absolute top-0 right-0 w-full h-full bg-gradient-to-bl from-white/5 to-transparent pointer-events-none z-20"></div>
            
            {/* LCD Grid Texture */}
            <div className="absolute inset-0 opacity-10 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNCIgaGVpZ2h0PSI0IiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPjxwYXRoIGQ9Ik0xIDFoMXYxSDF6IiBmaWxsPSIjMDAwIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiLz48L3N2Zz4=')] pointer-events-none z-10"></div>

            <div className="relative z-10 p-4 h-full flex flex-col justify-between">
                <AnimatePresence mode="wait">
                    {systemMessage ? (
                         <motion.div 
                            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                            className="absolute inset-0 flex items-center justify-center bg-retro-screen/90 text-stone-900"
                         >
                            <span className="font-digital text-2xl blink animate-pulse">[{systemMessage}]</span>
                         </motion.div>
                    ) : (
                        isOn && (
                            <textarea
                                value={input}
                                onChange={(e) => {
                                    playSound('key');
                                    setInput(e.target.value);
                                }}
                                placeholder="TYPE MESSAGE..."
                                className="w-full h-full bg-transparent border-none resize-none outline-none font-digital text-xl sm:text-2xl leading-none text-stone-900 placeholder-stone-900/30"
                                spellCheck={false}
                            />
                        )
                    )}
                </AnimatePresence>
                
                {/* Status Bar */}
                <div className="flex justify-between items-end text-stone-900/60 font-digital text-sm mt-2">
                    <span>MEM: {input.length}/256</span>
                    <div className="flex gap-2">
                        <span className={state === ProcessState.PROCESSING ? 'animate-pulse' : ''}>AI: READY</span>
                        <span className={state === ProcessState.PRINTING ? 'animate-pulse' : ''}>PRT: IDLE</span>
                    </div>
                </div>
            </div>
          </div>
        </div>

        {/* Controls Area */}
        <div className="grid grid-cols-8 gap-2 sm:gap-3 p-2 bg-stone-900/50 rounded-lg border border-white/5">
            
            {/* Left Function Keys */}
            <div className="col-span-2 grid grid-cols-1 gap-2">
                <Key char={<Power size={18} />} color="red" onClick={() => setIsOn(!isOn)} />
                <Key char={<Trash2 size={18} />} color="gray" onClick={() => { setInput(''); playSound('beep'); }} />
            </div>

            {/* Middle AI Keys */}
            <div className="col-span-4 grid grid-cols-3 gap-2 bg-stone-800 p-2 rounded shadow-inner">
                 <div className="col-span-3 text-[10px] text-center text-stone-500 tracking-widest mb-1">AI ENHANCER</div>
                 <Key char="RETRO" color="blue" onClick={() => handleEnhance('retro')} />
                 <Key char="POET" color="blue" onClick={() => handleEnhance('poetic')} />
                 <Key char="BRIEF" color="blue" onClick={() => handleEnhance('concise')} />
            </div>

            {/* Right Action Keys */}
            <div className="col-span-2 grid grid-cols-1 gap-2">
                 <Key char={<Share2 size={18} />} color="yellow" onClick={handleShare} />
                 <Key char={<Printer size={18} />} color="yellow" onClick={handlePrint} />
            </div>

            {/* Theme Selector */}
            <div className="col-span-8 flex justify-center gap-4 mt-2 py-2 border-t border-stone-700">
                {(['classic', 'urgent', 'love'] as const).map((t) => (
                    <button
                        key={t}
                        onClick={() => { playSound('key'); setTheme(t); }}
                        className={`flex items-center gap-1 text-xs font-mono uppercase transition-colors
                            ${theme === t ? 'text-moto-yellow' : 'text-stone-600'}
                        `}
                    >
                        <div className={`w-3 h-3 rounded-full border-2 border-stone-600 ${theme === t ? 'bg-moto-yellow border-moto-yellow' : 'bg-transparent'}`}></div>
                        {t}
                    </button>
                ))}
            </div>
        </div>

        {/* Paper Output Slot - 3D Geometry */}
        <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-3/4 h-6 bg-black rounded-b-lg shadow-[inset_0_5px_10px_rgba(0,0,0,1)] z-10 border-x-2 border-stone-700">
            {/* Internal darkness gradient */}
            <div className="absolute inset-0 bg-gradient-to-b from-black to-transparent opacity-80"></div>
        </div>

      </div>
      
      {/* Desk Shadow */}
      <div className="absolute -bottom-12 left-10 right-10 h-8 bg-black/60 blur-xl rounded-[100%]"></div>
    </div>
  );
};