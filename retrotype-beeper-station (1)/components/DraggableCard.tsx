import React, { useEffect, useState } from 'react';
import { motion, useAnimation } from 'framer-motion';
import { CardData } from '../types';
import { GripVertical, X } from 'lucide-react';

interface DraggableCardProps {
  data: CardData;
  containerRef: React.RefObject<HTMLElement>;
  onRemove: (id: string) => void;
  onDragStart: (id: string) => void;
  onDistributionComplete: (id: string) => void;
}

export const DraggableCard: React.FC<DraggableCardProps> = ({ 
  data, 
  containerRef, 
  onRemove,
  onDragStart,
  onDistributionComplete
}) => {
  const controls = useAnimation();
  const [isInteracted, setIsInteracted] = useState(false);

  useEffect(() => {
    const runSequence = async () => {
      if (data.isPrinting && !isInteracted) {
        // 1. Printing Phase: Slide down from the machine slot
        // We increase the distance slightly for the longer receipt look
        await controls.start({
          y: 80, 
          x: 0,
          opacity: 1,
          scale: 1,
          transition: { duration: 3, ease: "linear" } 
        });

        // 2. Distribution Phase: Slide to random spot on desk
        if (!isInteracted) {
          await controls.start({
            y: data.y,
            x: data.x,
            rotate: data.rotation,
            transition: { duration: 0.8, ease: "backOut" }
          });
          onDistributionComplete(data.id);
        }
      } else if (!data.isPrinting) {
        controls.set({ x: data.x, y: data.y, rotate: data.rotation, opacity: 1, scale: 1 });
      }
    };

    runSequence();
  }, [data.isPrinting, controls, isInteracted]);

  const handleDragStart = () => {
    setIsInteracted(true);
    controls.stop();
    onDragStart(data.id);
  };

  // Receipt jagged edge CSS pattern
  const jaggedEdgeStyle = {
    background: `
      linear-gradient(135deg, transparent 75%, #fdfbf7 75%) 0 0,
      linear-gradient(225deg, transparent 75%, #fdfbf7 75%) 0 0
    `,
    backgroundSize: '10px 10px',
    height: '10px',
    width: '100%',
  };

  return (
    <motion.div
      drag
      dragConstraints={containerRef}
      dragMomentum={false}
      animate={controls}
      initial={{ 
        opacity: 0, 
        y: -140, // Deeper inside machine
        x: 0,
        rotate: 0,
        scale: 0.98 
      }}
      onDragStart={handleDragStart}
      whileDrag={{ scale: 1.05, cursor: 'grabbing', zIndex: 100 }}
      className="absolute flex flex-col items-center touch-none" // touch-none prevents scroll on mobile
      style={{
        zIndex: isInteracted ? 50 : (data.isPrinting ? 20 : 10),
      }}
    >
      {/* Receipt Paper */}
      <div className={`
        w-56 bg-receipt-white text-receipt-ink shadow-lg
        flex flex-col items-center relative
        ${data.theme === 'urgent' ? 'border-l-4 border-red-500' : ''}
        ${data.theme === 'love' ? 'border-l-4 border-pink-400' : ''}
      `}>
        
        {/* Top Content */}
        <div className="w-full p-4 pb-2 flex flex-col gap-1">
            <div className="flex justify-between items-center border-b-2 border-dotted border-black/20 pb-2 mb-2">
                <span className="font-mono font-bold text-xs tracking-wider">MOTO-FIX</span>
                <span className="font-mono text-[10px] opacity-60">REC-{data.id.slice(-4)}</span>
            </div>

            {/* The Message */}
            <div className="min-h-[60px] py-2">
                <p className="font-mono text-sm leading-snug whitespace-pre-wrap break-words font-bold text-stone-800">
                    {data.text.toUpperCase()}
                </p>
            </div>
        </div>

        {/* Bottom Meta Data */}
        <div className="w-full bg-stone-100/50 p-3 pt-1 border-t border-dashed border-black/10 flex flex-col items-center gap-1">
            <div className="text-[10px] font-mono text-stone-400 w-full flex justify-between">
                <span>DATE</span>
                <span>TIME</span>
            </div>
            <div className="text-xs font-mono font-bold tracking-widest w-full flex justify-between">
                <span>{new Date().toLocaleDateString()}</span>
                <span>{data.timestamp}</span>
            </div>
            <div className="w-full h-4 mt-2 opacity-30 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0IiBoZWlnaHQ9IjMwIj48cmVjdCB3aWR0aD0iMiIgaGVpZ2h0PSIzMCIgZmlsbD0iIzAwMCIvPjwvc3ZnPg==')]"></div>
        </div>

        {/* Controls (Visible on Hover or Active) */}
        <div className="absolute -right-8 top-0 flex flex-col gap-2 opacity-0 hover:opacity-100 transition-opacity duration-200 group-hover:opacity-100">
             <button 
                onClick={(e) => {
                    e.stopPropagation();
                    onRemove(data.id);
                }}
                className="bg-stone-800 text-white p-1.5 rounded-full shadow-md hover:bg-red-500 transition-colors"
            >
                <X size={14} />
            </button>
             <div className="bg-stone-800 text-white p-1.5 rounded-full shadow-md cursor-grab active:cursor-grabbing">
                <GripVertical size={14} />
            </div>
        </div>

        {/* Jagged Bottom Edge */}
        <div className="w-full h-[8px] bg-receipt-white" style={{ 
             clipPath: 'polygon(0% 0%, 5% 100%, 10% 0%, 15% 100%, 20% 0%, 25% 100%, 30% 0%, 35% 100%, 40% 0%, 45% 100%, 50% 0%, 55% 100%, 60% 0%, 65% 100%, 70% 0%, 75% 100%, 80% 0%, 85% 100%, 90% 0%, 95% 100%, 100% 0%)',
             marginTop: '-1px' // fix subpixel gap
        }}></div>
      </div>

    </motion.div>
  );
};