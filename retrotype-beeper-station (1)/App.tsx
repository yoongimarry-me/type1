import React, { useState, useRef } from 'react';
import { Typewriter } from './components/Typewriter';
import { DraggableCard } from './components/DraggableCard';
import { CardData } from './types';
import { Info } from 'lucide-react';

const App: React.FC = () => {
  const [cards, setCards] = useState<CardData[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);

  // Generate a random position ensuring it's not directly under the machine initially
  const getRandomPosition = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    
    // Define boundaries (keep away from edges)
    const padding = 50; // Reduced padding for mobile
    const minX = -w / 2 + padding;
    const maxX = w / 2 - padding;
    const minY = 150; // Below the machine
    const maxY = h / 2 - 80; // Bottom of screen

    // Random X spread
    const x = Math.floor(Math.random() * (maxX - minX + 1)) + minX;
    // Random Y below the machine area
    const y = Math.floor(Math.random() * (maxY - minY + 1)) + minY;

    return { x, y };
  };

  const handlePrint = (text: string, theme: 'classic' | 'urgent' | 'love') => {
    const { x, y } = getRandomPosition();
    
    const newCard: CardData = {
      id: Date.now().toString(),
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      // Initial Target Position (used after printing)
      x, 
      y, 
      rotation: (Math.random() - 0.5) * 8, // Random tilt
      theme,
      isPrinting: true
    };
    
    setCards(prev => [...prev, newCard]);
  };

  const removeCard = (id: string) => {
    setCards(prev => prev.filter(c => c.id !== id));
  };

  const handleDragStart = (id: string) => {
    // When user grabs a card, mark it as no longer printing so it doesn't snap back
    setCards(prev => prev.map(c => c.id === id ? { ...c, isPrinting: false } : c));
  };

  const handleDistributionComplete = (id: string) => {
    // Animation finished moving card to side, settle state
    setCards(prev => prev.map(c => c.id === id ? { ...c, isPrinting: false } : c));
  };

  return (
    <div 
      ref={containerRef}
      className="relative w-full h-screen bg-stone-900 overflow-hidden flex flex-col items-center justify-center"
      style={{
        backgroundImage: `
          radial-gradient(circle at 50% 50%, #292524 0%, #1c1917 100%),
          url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%2344403c' fill-opacity='0.1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")
        `
      }}
    >
        {/* Background Info */}
        <div className="absolute top-6 left-6 text-stone-600 flex items-center gap-2 opacity-50 hover:opacity-100 transition-opacity z-50">
            <Info size={16} />
            <span className="text-xs font-mono tracking-widest hidden sm:inline">SYSTEM READY. DRAG OUTPUT MANUALLY IF JAMMED.</span>
            <span className="text-xs font-mono tracking-widest sm:hidden">MOTO-FIX 3000 MOBILE</span>
        </div>

        {/* Main Workspace - Machine Layer */}
        <main className="relative z-30 w-full px-2 sm:px-4 flex flex-col items-center gap-12 pointer-events-none">
            {/* The Machine (Pointer events enabled for buttons) */}
            <div className="w-full max-w-3xl pointer-events-auto flex justify-center">
                <Typewriter onPrint={handlePrint} />
            </div>
        </main>

        {/* Cards Layer - Positioned relatively to the screen center for easy calculation */}
        {/* We use a centered container for the cards so (0,0) aligns with the machine center */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none z-20 flex items-center justify-center">
            <div className="relative w-0 h-0 pointer-events-auto">
                {cards.map((card) => (
                    <DraggableCard 
                        key={card.id} 
                        data={card} 
                        containerRef={containerRef}
                        onRemove={removeCard}
                        onDragStart={handleDragStart}
                        onDistributionComplete={handleDistributionComplete}
                    />
                ))}
            </div>
        </div>
        
        {/* Overlay Scanline effect */}
        <div className="absolute inset-0 pointer-events-none bg-gradient-to-b from-transparent to-black/10 z-40 bg-[length:100%_3px]"></div>
    </div>
  );
};

export default App;