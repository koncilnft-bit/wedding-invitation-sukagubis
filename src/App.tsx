import React, { useState, useEffect, useRef } from 'react';
import './App.css';
import { submitRsvp, getRsvpList } from './lib/firebase';

// --- AUDIO SOUNDS ---
const playSound = (type: 'hover' | 'click' | 'select' | 'start') => {
  const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();
  
  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);
  
  switch (type) {
    case 'hover':
      oscillator.frequency.value = 400;
      gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.05);
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.05);
      break;
    case 'click':
      oscillator.frequency.value = 600;
      gainNode.gain.setValueAtTime(0.15, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.1);
      break;
    case 'select':
      oscillator.frequency.value = 800;
      gainNode.gain.setValueAtTime(0.2, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.2);
      break;
    case 'start':
      oscillator.frequency.value = 523.25;
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.3);
      break;
  }
};

// --- BACKGROUND MUSIC COMPONENT ---
const BackgroundMusic = ({ isPlaying }: { isPlaying: boolean }) => {
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (isPlaying) {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      
      // Play a note with customizable parameters
      const playNote = (freq: number, duration: number, delay: number, type: OscillatorType = 'square', volume: number = 0.08) => {
        setTimeout(() => {
          const osc = audioContext.createOscillator();
          const gain = audioContext.createGain();
          osc.connect(gain);
          gain.connect(audioContext.destination);
          osc.type = type;
          osc.frequency.value = freq;
          gain.gain.setValueAtTime(volume, audioContext.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration);
          osc.start(audioContext.currentTime);
          osc.stop(audioContext.currentTime + duration);
        }, delay);
      };

      // Play chord (multiple notes simultaneously)
      const playChord = (freqs: number[], duration: number, delay: number, volume: number = 0.06) => {
        freqs.forEach((freq, index) => {
          setTimeout(() => {
            const osc = audioContext.createOscillator();
            const gain = audioContext.createGain();
            osc.connect(gain);
            gain.connect(audioContext.destination);
            osc.type = index === 0 ? 'triangle' : 'sine';
            osc.frequency.value = freq;
            gain.gain.setValueAtTime(volume, audioContext.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration);
            osc.start(audioContext.currentTime);
            osc.stop(audioContext.currentTime + duration);
          }, delay);
        });
      };

      // Cheerful RPG-style melody - "Wedding Celebration Theme"
      const melody = () => {
        // Bar 1 - Intro (C Major)
        playChord([261.63, 329.63, 392.00], 0.25, 0);      // C-E-G
        playNote(523.25, 0.15, 100, 'square', 0.1);         // C5
        playNote(659.25, 0.15, 200, 'square', 0.1);         // E5
        playNote(783.99, 0.15, 300, 'square', 0.1);         // G5
        
        // Bar 2 - Upbeat phrase
        playNote(523.25, 0.2, 400, 'square', 0.12);         // C5
        playNote(587.33, 0.2, 550, 'square', 0.12);         // D5
        playNote(659.25, 0.25, 700, 'square', 0.12);        // E5
        playNote(783.99, 0.15, 900, 'square', 0.1);         // G5
        playNote(659.25, 0.15, 1050, 'square', 0.1);        // E5
        
        // Bar 3 - F Major chord progression
        playChord([349.23, 440.00, 523.25], 0.25, 1200);    // F-A-C
        playNote(698.46, 0.15, 1300, 'square', 0.1);        // F5
        playNote(783.99, 0.15, 1400, 'square', 0.1);        // G5
        playNote(880.00, 0.15, 1500, 'square', 0.1);        // A5
        
        // Bar 4 - Resolution
        playNote(783.99, 0.2, 1600, 'square', 0.12);        // G5
        playNote(698.46, 0.2, 1750, 'square', 0.12);        // F5
        playNote(587.33, 0.25, 1900, 'square', 0.12);       // D5
        playNote(523.25, 0.2, 2100, 'square', 0.1);         // C5
        
        // Bar 5 - G Major (build up)
        playChord([392.00, 493.88, 587.33], 0.25, 2300);    // G-B-D
        playNote(783.99, 0.15, 2400, 'square', 0.1);        // G5
        playNote(880.00, 0.15, 2500, 'square', 0.1);        // A5
        playNote(987.77, 0.15, 2600, 'square', 0.1);        // B5
        
        // Bar 6 - Climax
        playNote(1046.50, 0.3, 2700, 'square', 0.15);       // C6 (high!)
        playNote(987.77, 0.15, 2950, 'square', 0.1);        // B5
        playNote(880.00, 0.15, 3100, 'square', 0.1);        // A5
        playNote(783.99, 0.2, 3250, 'square', 0.12);        // G5
        
        // Bar 7 - Happy arpeggio
        playNote(659.25, 0.12, 3450, 'square', 0.1);        // E5
        playNote(783.99, 0.12, 3600, 'square', 0.1);        // G5
        playNote(987.77, 0.12, 3750, 'square', 0.1);        // B5
        playNote(783.99, 0.12, 3900, 'square', 0.1);        // G5
        
        // Bar 8 - Final resolution with bass
        playChord([261.63, 329.63, 392.00, 523.25], 0.4, 4050, 0.08); // Full C major chord
        playNote(523.25, 0.3, 4100, 'triangle', 0.15);      // C5 melody
        playNote(659.25, 0.2, 4400, 'square', 0.1);         // E5
        playNote(523.25, 0.4, 4600, 'square', 0.12);        // C5 (final note)
      };

      // Start the melody
      melody();
      // Loop every 5 seconds (faster tempo, more cheerful)
      intervalRef.current = setInterval(melody, 5000);
      
      return () => {
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
        }
      };
    }
  }, [isPlaying]);

  return null;
};

// --- KOMPONEN KUSTOM SVG PIXEL ART ---
const PixelHeart = ({ className = "w-8 h-8" }) => (
  <svg viewBox="0 0 11 11" className={className} shapeRendering="crispEdges" xmlns="http://www.w3.org/2000/svg">
    <rect fill="#e8b4b8" x="2" y="2" width="2" height="1" />
    <rect fill="#e8b4b8" x="7" y="2" width="2" height="1" />
    <rect fill="#e8b4b8" x="1" y="3" width="4" height="1" />
    <rect fill="#e8b4b8" x="6" y="3" width="4" height="1" />
    <rect fill="#e8b4b8" x="1" y="4" width="9" height="1" />
    <rect fill="#e8b4b8" x="2" y="5" width="7" height="1" />
    <rect fill="#e8b4b8" x="3" y="6" width="5" height="1" />
    <rect fill="#e8b4b8" x="4" y="7" width="3" height="1" />
    <rect fill="#e8b4b8" x="5" y="8" width="1" height="1" />
  </svg>
);

const PixelRing = ({ className = "w-8 h-8" }) => (
  <svg viewBox="0 0 11 11" className={className} shapeRendering="crispEdges" xmlns="http://www.w3.org/2000/svg">
    <rect fill="#d4af37" x="3" y="4" width="5" height="1" />
    <rect fill="#d4af37" x="2" y="5" width="1" height="3" />
    <rect fill="#d4af37" x="8" y="5" width="1" height="3" />
    <rect fill="#d4af37" x="3" y="8" width="5" height="1" />
    <rect fill="#7dd3c0" x="4" y="2" width="3" height="2" />
    <rect fill="#a8e6cf" x="5" y="2" width="1" height="1" />
  </svg>
);

const PixelSword = ({ className = "w-8 h-8" }) => (
  <svg viewBox="0 0 11 11" className={className} shapeRendering="crispEdges" xmlns="http://www.w3.org/2000/svg">
    <rect fill="#94a3b8" x="8" y="2" width="1" height="1" />
    <rect fill="#cbd5e1" x="7" y="3" width="1" height="1" />
    <rect fill="#cbd5e1" x="6" y="4" width="1" height="1" />
    <rect fill="#cbd5e1" x="5" y="5" width="1" height="1" />
    <rect fill="#d4af37" x="3" y="5" width="3" height="1" />
    <rect fill="#d4af37" x="5" y="3" width="1" height="3" />
    <rect fill="#7dd3c0" x="3" y="7" width="1" height="1" />
    <rect fill="#d4af37" x="2" y="8" width="1" height="1" />
  </svg>
);

// --- EFEK MESIN TIK (TYPEWRITER) ---
const Typewriter = ({ text, delay = 40, onComplete }: { text: string; delay?: number; onComplete?: () => void }) => {
  const [currentText, setCurrentText] = useState('');
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (currentIndex < text.length) {
      const timeout = setTimeout(() => {
        setCurrentText(prevText => prevText + text[currentIndex]);
        setCurrentIndex(prevIndex => prevIndex + 1);
      }, delay);
      return () => clearTimeout(timeout);
    } else if (onComplete) {
      onComplete();
    }
  }, [currentIndex, delay, text, onComplete]);

  return <span>{currentText}</span>;
};

// --- KOMPONEN KOTAK DIALOG RPG ---
const DialogBox = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <div className={`border-4 border-[#f5e6d3] bg-[#2d5a4a]/90 text-[#f5e6d3] p-4 relative pixel-shadow backdrop-blur-sm ${className}`}>
    {/* Sudut dekoratif */}
    <div className="absolute top-0 left-0 w-1 h-1 bg-[#2d5a4a] -mt-1 -ml-1"></div>
    <div className="absolute top-0 right-0 w-1 h-1 bg-[#2d5a4a] -mt-1 -mr-1"></div>
    <div className="absolute bottom-0 left-0 w-1 h-1 bg-[#2d5a4a] -mb-1 -ml-1"></div>
    <div className="absolute bottom-0 right-0 w-1 h-1 bg-[#2d5a4a] -mb-1 -mr-1"></div>
    {children}
  </div>
);

// --- APLIKASI UTAMA ---
function App() {
  const [gameState, setGameState] = useState<'start' | 'loading' | 'main'>('start');
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [rsvpStatus, setRsvpStatus] = useState<'hadir' | 'tidak' | null>(null);
  const [menuCursor, setMenuCursor] = useState(0);
  const [musicStarted, setMusicStarted] = useState(false);
  const [rsvpName, setRsvpName] = useState('');
  const [rsvpMessage, setRsvpMessage] = useState('');
  const [rsvpSubmitting, setRsvpSubmitting] = useState(false);
  const [rsvpList, setRsvpList] = useState<Array<{ id: string; nama?: string; ucapan?: string; status?: string }>>([]);
  const [showRsvpForm, setShowRsvpForm] = useState(false);

  // Simulasi Loading Screen
  useEffect(() => {
    if (gameState === 'loading') {
      const interval = setInterval(() => {
        setLoadingProgress(prev => {
          if (prev >= 100) {
            clearInterval(interval);
            setTimeout(() => setGameState('main'), 500);
            return 100;
          }
          return prev + 10;
        });
      }, 200);
      return () => clearInterval(interval);
    }
  }, [gameState]);

  // Load RSVP list from Firestore
  useEffect(() => {
    if (gameState === 'main') {
      getRsvpList().then(setRsvpList).catch(console.error);
    }
  }, [gameState, rsvpStatus]);

  // Handle RSVP Menu Selection
  const handleRsvpSelect = (choice: 'hadir' | 'tidak') => {
    playSound('select');
    setShowRsvpForm(true);
    setMenuCursor(choice === 'hadir' ? 0 : 1);
  };

  // Submit RSVP to Firestore
  const handleRsvpSubmit = async (choice: 'hadir' | 'tidak') => {
    if (!rsvpName.trim()) return;
    setRsvpSubmitting(true);
    try {
      await submitRsvp({
        nama: rsvpName.trim(),
        ucapan: rsvpMessage.trim(),
        status: choice,
      });
      playSound('select');
      setRsvpStatus(choice);
      setShowRsvpForm(false);
    } catch (err) {
      console.error('Failed to submit RSVP:', err);
    } finally {
      setRsvpSubmitting(false);
    }
  };

  const handleStart = () => {
    playSound('start');
    setMusicStarted(true);
    setGameState('loading');
  };

  const handleHover = () => {
    playSound('hover');
  };

  const handleClick = () => {
    playSound('click');
  };

  return (
    <div className="min-h-screen bg-[#1a3a2f] flex items-center justify-center p-0 md:p-8 font-sans crt">
      <BackgroundMusic isPlaying={musicStarted} />
      
      <div className="w-full h-screen md:h-[850px] max-w-md bg-[#0d1f1a] md:border-8 md:border-[#2d5a4a] md:rounded-t-3xl md:rounded-b-3xl relative overflow-hidden flex flex-col pixel-font text-[10px] md:text-xs">
        
        {/* BACKGROUND IMAGE */}
        <div 
          className="absolute inset-0 z-0"
          style={{
            backgroundImage: 'url(/background.jpg)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
            opacity: gameState === 'main' ? 0.4 : 0.2,
          }}
        />
        
        {/* OVERLAY GRADIENT */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#0d1f1a]/80 via-transparent to-[#0d1f1a]/90 z-[1]" />
        
        {/* DEKORASI BORDER LAYAR (Hanya Desktop) */}
        <div className="hidden md:block absolute top-0 w-full h-12 bg-[#2d5a4a]/90 border-b-4 border-[#1a3a2f] rounded-t-2xl z-20 flex items-center justify-center backdrop-blur-sm">
          <div className="w-2 h-2 rounded-full bg-[#e8b4b8] mr-2 animate-pulse"></div>
          <div className="text-[#f5e6d3] text-[8px] tracking-widest">WEDDING QUEST SYSTEM</div>
        </div>

        {/* AREA KONTEN GAME */}
        <div className="flex-1 text-[#f5e6d3] relative overflow-y-auto overflow-x-hidden pt-4 md:pt-16 pb-12 w-full h-full custom-scrollbar z-10">

          {/* SCREEN 1: START SCREEN */}
          {gameState === 'start' && (
            <div className="h-full flex flex-col items-center justify-center px-4 relative">
              {/* Efek Bintang Latar Belakang */}
              <div className="absolute top-10 left-10 w-1 h-1 bg-[#f5e6d3] blink" style={{animationDelay: '0.2s'}}></div>
              <div className="absolute top-20 right-12 w-1 h-1 bg-[#d4af37] blink" style={{animationDelay: '0.7s'}}></div>
              <div className="absolute bottom-32 left-20 w-1 h-1 bg-[#7dd3c0] blink" style={{animationDelay: '0.4s'}}></div>
              <div className="absolute top-40 left-1/4 w-1 h-1 bg-[#e8b4b8] blink" style={{animationDelay: '0.9s'}}></div>
              <div className="absolute bottom-48 right-16 w-1 h-1 bg-[#f5e6d3] blink" style={{animationDelay: '0.5s'}}></div>
              
              <div className="text-center mb-12 relative z-10">
                <h1 className="text-3xl text-[#d4af37] mb-4 drop-shadow-[0_4px_4px_rgba(0,0,0,0.5)]">FINAL<br/>WEDDING</h1>
                <h2 className="text-[#f5e6d3] text-sm mb-8 tracking-widest drop-shadow-lg">GILANG & NANDA</h2>
                <PixelHeart className="w-12 h-12 mx-auto animate-bounce" />
              </div>

              <div 
                className="mt-16 text-center cursor-pointer group relative z-10" 
                onClick={handleStart}
                onMouseEnter={handleHover}
              >
                <p className="text-[#7dd3c0] blink text-sm group-hover:text-[#f5e6d3] transition-colors drop-shadow-lg">
                  &gt; PRESS START &lt;
                </p>
              </div>
              
              <div className="absolute bottom-8 text-[8px] text-[#f5e6d3]/60 text-center w-full z-10">
                © 2026 PIXEL ROMANCE LTD.<br/>LICENSED BY LOVE
              </div>
            </div>
          )}

          {/* SCREEN 2: LOADING SCREEN */}
          {gameState === 'loading' && (
            <div className="h-full flex flex-col items-center justify-center px-8 relative z-10">
              <div className="mb-4 text-center text-[#f5e6d3]">MEMUAT ASET...</div>
              <div className="w-full border-2 border-[#f5e6d3] p-1 bg-[#0d1f1a]/80">
                <div 
                  className="h-4 bg-gradient-to-r from-[#7dd3c0] to-[#2d5a4a] transition-all duration-200" 
                  style={{ width: `${loadingProgress}%` }}
                ></div>
              </div>
              <div className="mt-4 text-[#d4af37]">{loadingProgress}%</div>
            </div>
          )}

          {/* SCREEN 3: MAIN INVITATION (SCROLLABLE) */}
          {gameState === 'main' && (
            <div className="flex flex-col px-4 pb-12 space-y-8 animate-fade-in relative z-10">
              
              {/* Header Section */}
              <div className="text-center mt-4">
                <DialogBox>
                  <Typewriter text="Seorang Player 1 dan Player 2 telah memutuskan untuk menggabungkan party mereka selamanya." delay={50} />
                </DialogBox>
              </div>

              {/* Karakter Section */}
              <div className="flex justify-between items-center px-4">
                <div className="flex flex-col items-center">
                  <div className="w-16 h-16 bg-[#2d5a4a]/80 border-2 border-[#f5e6d3] flex items-center justify-center mb-2 pixel-shadow overflow-hidden backdrop-blur-sm">
                    <img 
                      src="https://i.ibb.co.com/rRfWF294/Gilang-px.png" 
                      alt="Foto Pria" 
                      className="w-full h-full object-cover"
                      onError={(e) => { 
                        const target = e.target as HTMLImageElement;
                        target.onerror = null; 
                        target.src = "https://placehold.co/64x64/2d5a4a/FFF?text=G"; 
                      }}
                    />
                  </div>
                  <span className="text-[#7dd3c0]">GILANG</span>
                  <span className="text-[8px] text-[#f5e6d3]/60">LV. 29 KNIGHT</span>
                </div>
                
                <div className="flex flex-col items-center justify-center">
                  <PixelHeart className="w-8 h-8 animate-pulse mb-2" />
                  <span className="text-[#d4af37] text-[10px]">CO-OP MODE</span>
                </div>

                <div className="flex flex-col items-center">
                  <div className="w-16 h-16 bg-[#8b7355]/80 border-2 border-[#f5e6d3] flex items-center justify-center mb-2 pixel-shadow overflow-hidden backdrop-blur-sm">
                    <img 
                      src="https://i.ibb.co.com/zhbJ4cBW/Nanda-px.png" 
                      alt="Foto Wanita" 
                      className="w-full h-full object-cover"
                      onError={(e) => { 
                        const target = e.target as HTMLImageElement;
                        target.onerror = null; 
                        target.src = "https://placehold.co/64x64/8b7355/FFF?text=N"; 
                      }}
                    />
                  </div>
                  <span className="text-[#e8b4b8]">NANDA</span>
                  <span className="text-[8px] text-[#f5e6d3]/60">LV. 26 MAGE</span>
                </div>
              </div>

              {/* Quest Log (Detail Acara) */}
              <DialogBox className="border-[#d4af37]">
                <div className="flex items-center mb-4 border-b-2 border-[#d4af37] pb-2">
                  <PixelSword className="w-6 h-6 mr-2" />
                  <h3 className="text-[#d4af37]">QUEST LOG UTAMA</h3>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <p className="text-[#7dd3c0] mb-1">▶ MISI 1: AKAD NIKAH</p>
                    <p className="ml-4 text-[#f5e6d3]/80">WAKTU: Senin, 05 Oktober 2026</p>
                    <p className="ml-4 text-[#f5e6d3]/80">JAM: 08:00 WIB - Selesai</p>
                  </div>

                  <div>
                    <p className="text-[#7dd3c0] mb-1">▶ MISI 2: RESEPSI</p>
                    <p className="ml-4 text-[#f5e6d3]/80">WAKTU: Senin, 05 Oktober 2026</p>
                    <p className="ml-4 text-[#f5e6d3]/80">JAM: 11:00 WIB - Selesai</p>
                  </div>

                  <div>
                    <p className="text-[#e8b4b8] mb-1">▶ LOKASI DUNIA:</p>
                    <p className="ml-4 text-[#f5e6d3]/80">Rumah Mempelai Perempuan</p>
                    <p className="ml-4 text-[#f5e6d3]/80">Dusun Krajan, desa Bandungrejo, RT 29/RW 07, Kec. Bantur, Kab. Malang (Timur TB Jayahoki)</p>
                    <a 
                      href="https://maps.app.goo.gl/rzpFpWFZertE6cFG6?g_st=ac" 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="ml-4 mt-2 inline-block bg-[#2d5a4a] px-2 py-1 border border-[#f5e6d3] hover:bg-[#3d7a5a] transition"
                      onClick={handleClick}
                    >
                      [ BUKA PETA ]
                    </a>
                  </div>
                </div>
              </DialogBox>

              {/* Doa / Quote */}
              <div className="text-center px-4">
                <p className="text-[8px] text-[#f5e6d3]/70 italic">
                  "Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan untukmu isteri-isteri dari jenismu sendiri, supaya kamu cenderung dan merasa tenteram kepadanya..."
                </p>
                <p className="text-[8px] text-[#f5e6d3]/50 mt-2">(Ar-Rum: 21)</p>
              </div>

              {/* RSVP Battle Menu */}
              <DialogBox className="bg-[#0d1f1a]/90 border-[#e8b4b8]">
                <div className="mb-4 text-center border-b-2 border-[#f5e6d3]/30 pb-2">
                  <h3 className="text-[#e8b4b8]">SYSTEM MESSAGE</h3>
                  <p className="mt-2 text-[10px] text-[#f5e6d3]">Apakah Anda akan bergabung dalam party ini?</p>
                </div>

                {!rsvpStatus && !showRsvpForm ? (
                  <div className="flex">
                    <div className="w-1/2 flex flex-col space-y-4">
                      <button
                        className="flex items-center text-left hover:text-[#d4af37] transition-colors text-[#f5e6d3]"
                        onMouseEnter={() => { setMenuCursor(0); handleHover(); }}
                        onClick={() => handleRsvpSelect('hadir')}
                      >
                        <span className="w-4 inline-block">{menuCursor === 0 ? '▶' : ''}</span>
                        HADIR
                      </button>
                      <button
                        className="flex items-center text-left hover:text-[#d4af37] transition-colors text-[#f5e6d3]"
                        onMouseEnter={() => { setMenuCursor(1); handleHover(); }}
                        onClick={() => handleRsvpSelect('tidak')}
                      >
                        <span className="w-4 inline-block">{menuCursor === 1 ? '▶' : ''}</span>
                        TIDAK HADIR
                      </button>
                    </div>
                    <div className="w-1/2 border-l-2 border-[#f5e6d3]/50 pl-4 text-[8px] text-[#f5e6d3]/70 flex items-center">
                      {menuCursor === 0
                        ? "Pilih ini untuk mengkonfirmasi kehadiran Anda di acara dan menerima item suvenir."
                        : "Pilih ini jika Anda memiliki quest lain pada hari tersebut."}
                    </div>
                  </div>
                ) : showRsvpForm && !rsvpStatus ? (
                  <div className="space-y-3">
                    <div>
                      <label className="text-[8px] text-[#7dd3c0] block mb-1">NAMA PLAYER:</label>
                      <input
                        type="text"
                        value={rsvpName}
                        onChange={(e) => setRsvpName(e.target.value)}
                        placeholder="Masukkan nama..."
                        className="w-full bg-[#0d1f1a] border-2 border-[#f5e6d3]/50 text-[#f5e6d3] px-2 py-1 text-[10px] pixel-font focus:border-[#7dd3c0] outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[8px] text-[#7dd3c0] block mb-1">UCAPAN & DOA:</label>
                      <textarea
                        value={rsvpMessage}
                        onChange={(e) => setRsvpMessage(e.target.value)}
                        placeholder="Tulis ucapan..."
                        rows={3}
                        className="w-full bg-[#0d1f1a] border-2 border-[#f5e6d3]/50 text-[#f5e6d3] px-2 py-1 text-[10px] pixel-font focus:border-[#7dd3c0] outline-none resize-none"
                      />
                    </div>
                    <div className="flex space-x-2 pt-1">
                      <button
                        onClick={() => handleRsvpSubmit(menuCursor === 0 ? 'hadir' : 'tidak')}
                        disabled={rsvpSubmitting || !rsvpName.trim()}
                        className="flex-1 bg-[#2d5a4a] border-2 border-[#7dd3c0] text-[#f5e6d3] py-1 text-[10px] hover:bg-[#3d7a5a] transition disabled:opacity-50"
                      >
                        {rsvpSubmitting ? 'MENGIRIM...' : menuCursor === 0 ? '[ KONFIRMASI HADIR ]' : '[ KONFIRMASI TIDAK HADIR ]'}
                      </button>
                      <button
                        onClick={() => { setShowRsvpForm(false); handleClick(); }}
                        className="bg-[#0d1f1a] border-2 border-[#f5e6d3]/30 text-[#f5e6d3]/50 px-2 py-1 text-[10px] hover:text-[#f5e6d3] transition"
                      >
                        BATAL
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-4">
                    {rsvpStatus === 'hadir' ? (
                      <>
                        <p className="text-[#7dd3c0] mb-2">RSVP ACCEPTED!</p>
                        <p className="text-[#f5e6d3]">Terima kasih! Kami menunggu kehadiranmu di party kami.</p>
                      </>
                    ) : (
                      <>
                        <p className="text-[#d4af37] mb-2">RSVP RECORDED.</p>
                        <p className="text-[#f5e6d3]">Terima kasih atas konfirmasinya. Doa restu Anda sangat berarti bagi kami.</p>
                      </>
                    )}
                    <button
                      onClick={() => { handleClick(); setRsvpStatus(null); setRsvpName(''); setRsvpMessage(''); }}
                      className="mt-6 text-[#f5e6d3]/50 hover:text-[#f5e6d3] text-[8px]"
                    >
                      [ UBAH PILIHAN ]
                    </button>
                  </div>
                )}
              </DialogBox>

              {/* Ucapan / Guest Book */}
              {rsvpList.length > 0 && (
                <DialogBox className="border-[#7dd3c0]">
                  <div className="flex items-center mb-4 border-b-2 border-[#7dd3c0] pb-2">
                    <PixelHeart className="w-5 h-5 mr-2" />
                    <h3 className="text-[#7dd3c0]">PAPAN UCAPAN</h3>
                  </div>
                  <div className="space-y-3 max-h-48 overflow-y-auto custom-scrollbar">
                    {rsvpList.map((entry) => (
                      <div key={entry.id} className="border-b border-[#f5e6d3]/20 pb-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[#d4af37] text-[10px]">{entry.nama}</span>
                          <span className={`text-[8px] ${entry.status === 'hadir' ? 'text-[#7dd3c0]' : 'text-[#e8b4b8]'}`}>
                            {entry.status === 'hadir' ? 'HADIR' : 'TIDAK HADIR'}
                          </span>
                        </div>
                        {entry.ucapan && (
                          <p className="text-[8px] text-[#f5e6d3]/70 mt-1">"{entry.ucapan}"</p>
                        )}
                      </div>
                    ))}
                  </div>
                </DialogBox>
              )}

              {/* Footer */}
              <div className="text-center pt-8 pb-4">
                <PixelRing className="w-8 h-8 mx-auto mb-4" />
                <p className="text-[#f5e6d3]">GILANG & NANDA</p>
                <p className="text-[8px] text-[#f5e6d3]/50 mt-2">GAME SAVED.</p>
              </div>

            </div>
          )}
        </div>

        {/* D-PAD & BUTTONS (DEKORASI BAWAH UNTUK MOBILE) */}
        <div className="h-24 bg-[#2d5a4a]/90 border-t-4 border-[#1a3a2f] flex justify-between items-center px-8 z-20 backdrop-blur-sm">
          {/* D-Pad */}
          <div className="relative w-16 h-16 opacity-50">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-5 h-6 bg-[#0d1f1a] rounded-t-sm"></div>
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-5 h-6 bg-[#0d1f1a] rounded-b-sm"></div>
            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-6 h-5 bg-[#0d1f1a] rounded-l-sm"></div>
            <div className="absolute right-0 top-1/2 -translate-y-1/2 w-6 h-5 bg-[#0d1f1a] rounded-r-sm"></div>
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-5 h-5 bg-[#0d1f1a]"></div>
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 bg-[#2d5a4a] rounded-full"></div>
          </div>
          
          {/* A/B Buttons */}
          <div className="flex space-x-4 opacity-50 relative -top-2">
            <div className="w-8 h-8 rounded-full bg-[#e8b4b8] shadow-[2px_2px_0px_0px_rgba(0,0,0,0.5)] flex items-center justify-center translate-y-4">
              <span className="text-[8px] text-[#8b5a5a] font-bold ml-6 mt-6">B</span>
            </div>
            <div className="w-8 h-8 rounded-full bg-[#7dd3c0] shadow-[2px_2px_0px_0px_rgba(0,0,0,0.5)] flex items-center justify-center">
              <span className="text-[8px] text-[#2d5a4a] font-bold ml-6 mt-6">A</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

export default App;
