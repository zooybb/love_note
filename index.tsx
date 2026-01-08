import React, { useState, useEffect, useRef, useCallback } from 'react';
import { createRoot } from 'react-dom/client';
import { GoogleGenAI } from "@google/genai";

// --- Types ---
interface Note {
  id: string;
  text: string;
  x: number;
  y: number;
  rotation: number;
  isNew: boolean;
  sealType: number; 
  timestamp: string;
  serial: string;
}

// --- Components ---

const Barcode: React.FC = () => (
  <div style={{ display: 'flex', gap: '1px', height: '14px', alignItems: 'flex-end', opacity: 0.7 }}>
    {[2, 5, 1, 3, 2, 6, 1, 4, 3, 2, 1, 5, 2, 4, 1, 3].map((h, i) => (
      <div key={i} style={{ width: i % 4 === 0 ? '2px' : '1px', height: `${h * 2.5}px`, background: '#000' }} />
    ))}
  </div>
);

const StickyNote: React.FC<{ 
  note: Note; 
  onDragStart: (id: string, e: React.MouseEvent | React.TouchEvent) => void;
  onDelete: (id: string) => void;
}> = ({ 
  note, 
  onDragStart,
  onDelete
}) => {
  const seals = [
    { text: "APPROVED", color: "rgba(192, 57, 43, 0.7)", shape: "rect" },
    { text: "FIXED", color: "rgba(39, 174, 96, 0.7)", shape: "circle" },
    { text: "URGENT", color: "rgba(230, 126, 34, 0.7)", shape: "rect" },
    { text: "ARCHIVED", color: "rgba(44, 62, 80, 0.7)", shape: "rect" }
  ];
  const currentSeal = seals[note.sealType];
  
  return (
    <div
      onMouseDown={(e) => onDragStart(note.id, e)}
      onTouchStart={(e) => onDragStart(note.id, e)}
      style={{
        position: 'absolute',
        left: note.x,
        top: note.y,
        width: '340px', // Matched to typewriter width
        minHeight: '220px',
        background: '#fffef2', 
        padding: '30px 25px',
        boxShadow: '8px 15px 45px rgba(0,0,0,0.7)',
        transform: `rotate(${note.rotation}deg)`,
        cursor: 'grab',
        color: '#222',
        fontSize: '1.15rem', // Smaller font size as requested
        lineHeight: '1.4',
        userSelect: 'none',
        zIndex: note.isNew ? 5 : 10,
        animation: note.isNew ? 'paper-emerge 1.5s ease-out forwards' : 'none',
        wordBreak: 'break-word',
        display: 'flex',
        flexDirection: 'column',
        clipPath: 'polygon(0% 4px, 2% 0%, 5% 5px, 8% 1px, 11% 6px, 14% 0%, 17% 5px, 20% 7px, 23% 1px, 26% 5px, 29% 0%, 32% 6px, 35% 2px, 38% 7px, 41% 1px, 44% 5px, 47% 0%, 50% 6px, 53% 2px, 56% 7px, 59% 0%, 62% 6px, 65% 2px, 68% 7px, 71% 0%, 74% 6px, 77% 2px, 80% 7px, 83% 0%, 86% 6px, 89% 2px, 92% 7px, 95% 1px, 98% 5px, 100% 2px, 100% 96%, 98% 100%, 95% 95%, 92% 99%, 89% 94%, 86% 100%, 83% 96%, 80% 94%, 77% 99%, 74% 95%, 71% 100%, 68% 96%, 65% 94%, 62% 99%, 59% 96%, 56% 100%, 53% 96%, 50% 94%, 47% 99%, 44% 96%, 41% 100%, 38% 96%, 35% 94%, 32% 99%, 29% 95%, 26% 100%, 23% 96%, 20% 94%, 17% 99%, 14% 96%, 11% 100%, 8% 95%, 5% 94%, 2% 99%, 0% 95%)',
      }}
    >
      <div style={{
        position: 'absolute',
        inset: 0,
        opacity: 0.1,
        pointerEvents: 'none',
        backgroundImage: 'url("https://www.transparenttextures.com/patterns/natural-paper.png")',
        zIndex: 0
      }} />

      <div 
        onClick={(e) => { e.stopPropagation(); onDelete(note.id); }}
        title="Discard receipt"
        style={{
          position: 'absolute',
          top: '15px',
          right: '20px',
          color: '#e74c3c',
          cursor: 'pointer',
          fontSize: '0.7rem',
          fontWeight: 'bold',
          border: '1.5px solid #e74c3c',
          padding: '1px 5px',
          transform: 'rotate(12deg)',
          zIndex: 20,
          background: 'rgba(231, 76, 60, 0.05)',
          textTransform: 'uppercase'
        }}
      >
        DISCARD
      </div>

      <div style={{
        fontSize: '0.65rem',
        textAlign: 'center',
        marginBottom: '20px',
        opacity: 0.5,
        letterSpacing: '2px',
        borderBottom: '1px dashed rgba(0,0,0,0.1)',
        paddingBottom: '10px',
        fontWeight: 'bold'
      }}>
        MOTOROLA DATA ARCHIVE<br/>
        SERIAL: {note.serial}
      </div>

      <div style={{ position: 'relative', zIndex: 1, flexGrow: 1, padding: '0 5px' }}>
        {note.text}
      </div>

      <div style={{
        marginTop: '20px',
        borderTop: '1px dashed rgba(0,0,0,0.1)',
        paddingTop: '15px',
        display: 'flex',
        flexDirection: 'column',
        gap: '8px'
      }}>
        <div style={{ fontSize: '0.6rem', opacity: 0.5, fontFamily: 'monospace' }}>
          DATE: {note.timestamp}<br/>
          AUTH_CODE: {note.id.toUpperCase()}
        </div>
        <Barcode />
      </div>

      <div style={{
        position: 'absolute',
        bottom: '50px',
        right: '20px',
        border: `2px solid ${currentSeal.color}`,
        borderRadius: currentSeal.shape === 'rect' ? '2px' : '50%',
        padding: '2px 8px',
        color: currentSeal.color,
        fontWeight: 'bold',
        fontSize: '0.8rem',
        transform: 'rotate(-20deg)',
        textTransform: 'uppercase',
        letterSpacing: '1px',
        pointerEvents: 'none',
        userSelect: 'none',
        maskImage: 'url("https://www.transparenttextures.com/patterns/asfalt-dark.png")',
        display: 'inline-block',
        zIndex: 2,
        opacity: 0.7
      }}>
        {currentSeal.text}
      </div>
    </div>
  );
};

const TypewriterMachine = ({ 
  inputText, 
  setInputText, 
  onPrint 
}: { 
  inputText: string; 
  setInputText: (v: string) => void; 
  onPrint: () => void 
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const [isLoadingQuote, setIsLoadingQuote] = useState(false);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && inputText.trim()) {
      onPrint();
    }
  };

  const generateRandomWisdom = async () => {
    if (isLoadingQuote) return;
    setIsLoadingQuote(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: 'Generate a short, healing, inspirational quote. Randomly choose between Chinese, English, or Japanese. Return only the quote text without quotes.',
        config: {
          systemInstruction: 'You are a wise philosopher. Keep it under 60 characters.',
          temperature: 1.0,
        }
      });
      const quote = response.text || "";
      setInputText(quote.trim());
    } catch (error) {
      console.error("Failed to fetch wisdom:", error);
      setInputText("Buffer Error: Please try again.");
    } finally {
      setIsLoadingQuote(false);
    }
  };

  return (
    <div className="typewriter-container" style={{
      position: 'absolute',
      bottom: '40px',
      left: '50%',
      transform: 'translateX(-50%)',
      width: '340px',
      height: '260px', 
      background: '#fdfdfd',
      borderRadius: '20px 20px 10px 10px',
      boxShadow: `
        0 4px 0 #ddd,
        0 10px 0 #ccc,
        0 18px 0 #bbb,
        0 25px 50px rgba(0,0,0,0.8),
        inset -8px -8px 20px rgba(0,0,0,0.05),
        inset 8px 8px 20px rgba(255,255,255,1)
      `,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'flex-start',
      paddingTop: '35px',
      zIndex: 100,
      border: '1px solid #eef0f2',
      backgroundImage: 'linear-gradient(135deg, #ffffff 0%, #f0f2f5 100%)',
    }}>
      {/* 3D Panel Detail */}
      <div style={{
        position: 'absolute',
        top: '20px',
        width: '80%',
        height: '4px',
        background: '#e0e0e0',
        borderRadius: '2px',
        boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.1), 0 1px 0 #fff'
      }} />

      <div style={{
        fontSize: '0.7rem',
        color: '#aaa',
        letterSpacing: '4px',
        fontWeight: 'bold',
        marginBottom: '15px',
        textShadow: '0.5px 0.5px 0 #fff'
      }}>
        MOTOROLA <span style={{ color: '#000', opacity: 0.3 }}>FIXBEEPER_XP</span>
      </div>

      <div style={{
        width: '210px',
        height: '18px',
        background: '#050505',
        borderRadius: '10px',
        boxShadow: '0 4px 10px rgba(0,0,0,0.4), inset 0 2px 4px rgba(255,255,255,0.1)',
        marginBottom: '15px',
        border: '2px solid #1a1a1a'
      }} />

      {/* Screen */}
      <div style={{
        width: '270px',
        height: '100px',
        background: '#010101',
        borderRadius: '8px',
        boxShadow: `
          inset 0 0 25px #000,
          0 1px 2px rgba(255,255,255,0.6)
        `,
        padding: '12px',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        border: '4px solid #3a3a3a',
        overflow: 'hidden'
      }}>
        <div style={{
          position: 'absolute',
          inset: 0,
          background: 'repeating-linear-gradient(0deg, transparent 0px, transparent 1px, rgba(0,255,65,0.03) 2px)',
          backgroundSize: '100% 3px',
          pointerEvents: 'none',
          zIndex: 2,
        }} />

        <div style={{
          color: '#00ff41',
          fontSize: '1.3rem',
          lineHeight: '1.2',
          height: '100%',
          overflow: 'hidden',
          display: 'flex',
          flexWrap: 'wrap',
          alignContent: 'flex-start',
          position: 'relative',
          zIndex: 1,
          textShadow: '0 0 6px rgba(0,255,65,0.5)',
        }}>
          {inputText}
          <span style={{
            display: 'inline-block',
            width: '9px',
            height: '20px',
            background: '#00ff41',
            marginLeft: '2px',
            boxShadow: '0 0 8px #00ff41',
            animation: 'blink 0.8s step-end infinite',
            visibility: isFocused ? 'visible' : 'hidden'
          }} />
        </div>
        
        <input
          autoFocus
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          style={{
            position: 'absolute',
            inset: 0,
            opacity: 0,
            cursor: 'text',
            zIndex: 10,
          }}
        />
      </div>

      {/* Button Panel */}
      <div style={{ 
        marginTop: '15px', 
        display: 'flex', 
        gap: '12px', 
        alignItems: 'center' 
      }}>
        {/* Wisdom Button with Heart */}
        <button 
          onClick={generateRandomWisdom}
          disabled={isLoadingQuote}
          title="Inspire me"
          style={{
            width: '36px',
            height: '36px',
            background: '#e74c3c',
            color: '#fff',
            border: 'none',
            borderRadius: '50%',
            cursor: 'pointer',
            fontSize: '1.2rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 0 #c0392b',
            transition: 'all 0.05s',
            outline: 'none',
            padding: 0
          }}
          onMouseDown={(e) => { 
            if (!isLoadingQuote) {
              e.currentTarget.style.transform = 'translateY(2px)'; 
              e.currentTarget.style.boxShadow = '0 2px 0 #c0392b'; 
            }
          }}
          onMouseUp={(e) => { 
            e.currentTarget.style.transform = 'translateY(0)'; 
            e.currentTarget.style.boxShadow = '0 4px 0 #c0392b'; 
          }}
        >
          <span style={{ 
            animation: isLoadingQuote ? 'heart-beat 0.6s infinite' : 'none' 
          }}>❤️</span>
        </button>

        {/* Execute Button */}
        <button 
          onClick={onPrint}
          disabled={!inputText.trim() || isLoadingQuote}
          style={{
            padding: '8px 24px',
            background: inputText.trim() ? '#2c3e50' : '#bdc3c7',
            color: '#fff',
            border: 'none',
            borderRadius: '4px',
            fontFamily: 'inherit',
            fontSize: '1rem',
            cursor: inputText.trim() ? 'pointer' : 'default',
            boxShadow: inputText.trim() ? '0 5px 0 #1a252f' : '0 5px 0 #95a5a6',
            transition: 'transform 0.05s',
            outline: 'none',
            textTransform: 'uppercase',
            letterSpacing: '2px',
            fontWeight: 'bold'
          }}
          onMouseDown={(e) => { 
            if (inputText.trim()) {
              e.currentTarget.style.transform = 'translateY(3px)'; 
              e.currentTarget.style.boxShadow = '0 2px 0 #1a252f'; 
            }
          }}
          onMouseUp={(e) => { 
            e.currentTarget.style.transform = 'translateY(0)'; 
            e.currentTarget.style.boxShadow = inputText.trim() ? '0 5px 0 #1a252f' : '0 5px 0 #95a5a6'; 
          }}
        >
          EXECUTE
        </button>
      </div>

      <style>{`
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0; }
        }
        @keyframes heart-beat {
          0% { transform: scale(1); }
          50% { transform: scale(1.3); }
          100% { transform: scale(1); }
        }
        @keyframes paper-emerge {
          0% { 
            transform: translate(-50%, 0) rotate(0deg) scale(0.4);
            bottom: 300px;
            left: 50%;
            opacity: 0;
            z-index: 4;
          }
          20% { opacity: 1; }
          75% { 
            transform: translate(-50%, -200px) rotate(0deg) scale(1);
            bottom: 300px;
            left: 50%;
          }
          100% {
             transform: translate(-50%, -260px) rotate(2deg) scale(1);
             bottom: 300px;
             left: 50%;
          }
        }
      `}</style>
    </div>
  );
};

const App = () => {
  const [inputText, setInputText] = useState("");
  const [notes, setNotes] = useState<Note[]>([]);
  const [draggingNoteId, setDraggingNoteId] = useState<string | null>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handlePrint = () => {
    if (!inputText.trim()) return;

    const now = new Date();
    const timestamp = `${now.getFullYear()}.${(now.getMonth()+1).toString().padStart(2, '0')}.${now.getDate().toString().padStart(2, '0')} ${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    const serial = `MTR-${Math.floor(100000 + Math.random() * 900000)}`;

    const newNote: Note = {
      id: Math.random().toString(36).substr(2, 9),
      text: inputText,
      x: window.innerWidth / 2, 
      y: window.innerHeight - 300, 
      rotation: Math.random() * 6 - 3,
      isNew: true,
      sealType: Math.floor(Math.random() * 4),
      timestamp,
      serial
    };

    setNotes(prev => [...prev, newNote]);
    setInputText("");

    setTimeout(() => {
      setNotes(prev => prev.map(n => n.id === newNote.id ? { 
        ...n, 
        isNew: false, 
        x: (window.innerWidth / 2) - 170, 
        y: (window.innerHeight - 620) 
      } : n));
    }, 1500);
  };

  const handleDelete = (id: string) => {
    setNotes(prev => prev.filter(n => n.id !== id));
  };

  const startDrag = (id: string, e: React.MouseEvent | React.TouchEvent) => {
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    
    const note = notes.find(n => n.id === id);
    if (!note || note.isNew) return;

    setNotes(prev => {
      const target = prev.find(n => n.id === id);
      const others = prev.filter(n => n.id !== id);
      return target ? [...others, target] : prev;
    });

    setDraggingNoteId(id);
    setOffset({
      x: clientX - note.x,
      y: clientY - note.y
    });
  };

  const onMove = useCallback((e: MouseEvent | TouchEvent) => {
    if (!draggingNoteId) return;
    const clientX = 'touches' in e ? (e as TouchEvent).touches[0].clientX : (e as MouseEvent).clientX;
    const clientY = 'touches' in e ? (e as TouchEvent).touches[0].clientY : (e as MouseEvent).clientY;
    setNotes(prev => prev.map(n => n.id === draggingNoteId ? { ...n, x: clientX - offset.x, y: clientY - offset.y } : n));
  }, [draggingNoteId, offset]);

  const onEnd = useCallback(() => setDraggingNoteId(null), []);

  useEffect(() => {
    if (draggingNoteId) {
      window.addEventListener('mousemove', onMove);
      window.addEventListener('mouseup', onEnd);
      window.addEventListener('touchmove', onMove, { passive: false });
      window.addEventListener('touchend', onEnd);
    }
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onEnd);
      window.removeEventListener('touchmove', onMove);
      window.removeEventListener('touchend', onEnd);
    };
  }, [draggingNoteId, onMove, onEnd]);

  return (
    <div style={{
        width: '100vw',
        height: '100vh',
        background: '#050505',
        overflow: 'hidden',
        position: 'relative',
        backgroundImage: `
          radial-gradient(circle at 50% 50%, #101010 0%, #020202 100%),
          linear-gradient(rgba(0, 255, 65, 0.005) 1px, transparent 1px),
          linear-gradient(90deg, rgba(0, 255, 65, 0.005) 1px, transparent 1px)
        `,
        backgroundSize: '100% 100%, 60px 60px, 60px 60px',
      }}>
      
      {notes.map(note => (
        <StickyNote 
          key={note.id} 
          note={note} 
          onDragStart={startDrag}
          onDelete={handleDelete}
        />
      ))}

      <TypewriterMachine 
        inputText={inputText} 
        setInputText={setInputText} 
        onPrint={handlePrint}
      />

      <div style={{
        position: 'absolute',
        top: '30px',
        left: '30px',
        color: 'rgba(0, 255, 65, 0.4)',
        fontSize: '0.85rem',
        textTransform: 'uppercase',
        pointerEvents: 'none',
        lineHeight: '1.8',
        fontFamily: 'VT323, monospace'
      }}>
        [ STATUS: SECURE_LINK_ON ]<br/>
        [ STORAGE: {notes.length.toString().padStart(2, '0')}/99_UNIT ]<br/>
        [ LOCATION: UNKNOWN_GRID ]
      </div>

      <div style={{
        position: 'absolute',
        bottom: '20px',
        width: '100%',
        color: '#111',
        fontSize: '0.8rem',
        textAlign: 'center',
        pointerEvents: 'none',
        letterSpacing: '6px',
        fontWeight: 'bold',
        textTransform: 'uppercase',
        opacity: 0.6
      }}>
        MOTOROLA FIXBEEPER • RETRO ARCHIVE SYSTEM
      </div>
    </div>
  );
};

const rootElement = document.getElementById('root');
if (rootElement) {
  createRoot(rootElement).render(<App />);
}
