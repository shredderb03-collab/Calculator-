import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Delete, HelpCircle, Key, Cpu, RotateCcw, VolumeX, Volume2, History } from 'lucide-react';
import { CalculatorState } from '../types';

interface CalculatorProps {
  onUnlock: (secretType: 'secret-override' | 'secret-matrix' | 'secret-spy') => void;
  onCodeModeToggle: (active: boolean) => void;
  codeModeActive: boolean;
  isSplitLayout?: boolean;
}

export default function Calculator({ onUnlock, onCodeModeToggle, codeModeActive, isSplitLayout = false }: CalculatorProps) {
  const [calc, setCalc] = useState<CalculatorState>({
    displayValue: '0',
    previousValue: null,
    operation: null,
    isNewInput: true,
    history: [],
  });
  
  const [equation, setEquation] = useState<string>('');
  const [showHistory, setShowHistory] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [lastBypasses, setLastBypasses] = useState<string[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Play a beautiful subtle synth click sound on tactile press if sound is enabled
  const playClick = (type: 'number' | 'operator' | 'action' | 'override') => {
    if (!soundEnabled) return;
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      if (type === 'number') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(440, ctx.currentTime); // A4
        gain.gain.setValueAtTime(0.04, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
        osc.start();
        osc.stop(ctx.currentTime + 0.08);
      } else if (type === 'operator') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(554.37, ctx.currentTime); // C#5
        gain.gain.setValueAtTime(0.03, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);
        osc.start();
        osc.stop(ctx.currentTime + 0.12);
      } else if (type === 'action') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(329.63, ctx.currentTime); // E4
        gain.gain.setValueAtTime(0.05, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);
        osc.start();
        osc.stop(ctx.currentTime + 0.1);
      } else if (type === 'override') {
        // Double-beep sequence
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(880, ctx.currentTime);
        gain.gain.setValueAtTime(0.05, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2);
        osc.start();
        osc.stop(ctx.currentTime + 0.2);
        
        // Second beep
        setTimeout(() => {
          const ctx2 = new (window.AudioContext || (window as any).webkitAudioContext)();
          const osc2 = ctx2.createOscillator();
          const gain2 = ctx2.createGain();
          osc2.connect(gain2);
          gain2.connect(ctx2.destination);
          osc2.type = 'sawtooth';
          osc2.frequency.setValueAtTime(1046.50, ctx2.currentTime); // C6
          gain2.gain.setValueAtTime(0.05, ctx2.currentTime);
          gain2.gain.exponentialRampToValueAtTime(0.001, ctx2.currentTime + 0.25);
          osc2.start();
          osc2.stop(ctx2.currentTime + 0.25);
        }, 150);
      }
    } catch (e) {
      // Audio context policy safe block
    }
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  // Keyboard support listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      
      const key = e.key;
      
      if (/[0-9]/.test(key)) {
        handleNumber(key);
      } else if (key === '.') {
        handleDecimal();
      } else if (['+', '-', '*', '/'].includes(key)) {
        handleOperator(key);
      } else if (key === 'Enter' || key === '=') {
        e.preventDefault();
        handleCalculate();
      } else if (key === 'Backspace') {
        handleBackspace();
      } else if (key === 'Escape' || key === 'c' || key === 'C') {
        handleClear();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [calc, codeModeActive]);

  const handleNumber = (num: string) => {
    playClick('number');
    let newValue = calc.displayValue;
    
    if (codeModeActive) {
      if (calc.isNewInput) {
        newValue = num;
      } else {
        newValue = calc.displayValue + num;
      }
    } else {
      if (calc.isNewInput || calc.displayValue === '0') {
        newValue = num;
      } else {
        newValue = calc.displayValue + num;
      }
    }

    setCalc(prev => {
      const nextState = {
        ...prev,
        displayValue: newValue,
        isNewInput: false,
      };
      
      // Real-time check for bypass codes whenever input changes in Code Mode
      if (codeModeActive) {
        checkBypassCode(newValue);
      }
      
      return nextState;
    });

    if (equation.endsWith('=')) {
      setEquation(num);
    } else {
      if (codeModeActive) {
        setEquation(prev => calc.isNewInput ? num : prev + num);
      } else {
        setEquation(prev => (prev === '0' || calc.isNewInput) ? num : prev + num);
      }
    }
  };

  const handleDecimal = () => {
    playClick('number');
    if (calc.isNewInput) {
      setCalc(prev => ({ ...prev, displayValue: '0.', isNewInput: false }));
      setEquation('0.');
      return;
    }
    if (!calc.displayValue.includes('.')) {
      setCalc(prev => ({ ...prev, displayValue: prev.displayValue + '.', isNewInput: false }));
      setEquation(prev => prev + '.');
    }
  };

  const handleOperator = (op: string) => {
    playClick('operator');
    const val = parseFloat(calc.displayValue);
    
    // Evaluate if there's already an active operation
    if (calc.operation && !calc.isNewInput) {
      const result = evaluateNow();
      setCalc(prev => ({
        ...prev,
        displayValue: String(result),
        previousValue: String(result),
        operation: op,
        isNewInput: true,
      }));
      setEquation(`${result} ${op} `);
    } else {
      setCalc(prev => ({
        ...prev,
        previousValue: prev.displayValue,
        operation: op,
        isNewInput: true,
      }));
      setEquation(`${calc.displayValue} ${op} `);
    }
  };

  const evaluateNow = (): number => {
    const prev = parseFloat(calc.previousValue || '0');
    const current = parseFloat(calc.displayValue);
    
    switch (calc.operation) {
      case '+': return prev + current;
      case '-': return prev - current;
      case '*': return prev * current;
      case '/': return current !== 0 ? prev / current : 0;
      default: return current;
    }
  };

  const handleCalculate = () => {
    playClick('operator');
    if (!calc.operation || calc.previousValue === null) return;
    
    const prevVal = calc.previousValue;
    const currVal = calc.displayValue;
    const op = calc.operation;
    
    const result = evaluateNow();
    const resultStr = String(Number(result.toFixed(8))); // Prevent gross float inaccuracies
    
    const completedEq = `${prevVal} ${op} ${currVal} =`;
    
    setCalc(prev => ({
      ...prev,
      displayValue: resultStr,
      previousValue: null,
      operation: null,
      isNewInput: true,
      history: [completedEq + ' ' + resultStr, ...prev.history].slice(0, 20),
    }));
    
    setEquation(`${resultStr}`);
  };

  const handleClear = () => {
    playClick('action');
    setCalc({
      displayValue: '0',
      previousValue: null,
      operation: null,
      isNewInput: true,
      history: calc.history,
    });
    setEquation('');
  };

  const handleBackspace = () => {
    playClick('action');
    if (calc.isNewInput || calc.displayValue === '0' || calc.displayValue.length <= 1) {
      setCalc(prev => ({ ...prev, displayValue: '0', isNewInput: true }));
      setEquation('');
    } else {
      const newVal = calc.displayValue.slice(0, -1);
      setCalc(prev => ({ ...prev, displayValue: newVal }));
      setEquation(newVal);
      if (codeModeActive) {
        checkBypassCode(newVal);
      }
    }
  };

  const handleToggleSign = () => {
    playClick('action');
    const inverted = String(parseFloat(calc.displayValue) * -1);
    setCalc(prev => ({ ...prev, displayValue: inverted }));
    setEquation(inverted);
  };

  const handlePercent = () => {
    playClick('action');
    const percentVal = String(parseFloat(calc.displayValue) / 100);
    setCalc(prev => ({ ...prev, displayValue: percentVal }));
    setEquation(percentVal);
  };

  const handleToggleCodeModeLocal = () => {
    const targetState = !codeModeActive;
    onCodeModeToggle(targetState);
    handleClear();
    
    if (targetState) {
      playClick('override');
      showToast("🔒 Code Mode Activated. I don't know why I added code mode. I dont think it does anything lol");
    } else {
      playClick('action');
      showToast('🔓 Code Mode Decoupled. Standard Calculation Active.');
    }
  };

  const checkBypassCode = (code: string) => {
    if (code === '0000') {
      playClick('override');
      showToast('🟢 welcome to cool_85 links that I found.');
      setTimeout(() => {
        onUnlock('secret-override');
      }, 1200);
    } else if (code === '1337') {
      playClick('override');
      showToast('🟢 Custom Proxy Protocol: 1337 Cybernetic Core Unlocked. Initializing Matrix Grid...');
      setTimeout(() => {
        onUnlock('secret-matrix');
      }, 1200);
    } else if (code === '0007') {
      playClick('override');
      showToast('🟢 Direct Spy Comms: Agent 007 Credentials Sighted. Contacting London Head Office...');
      setTimeout(() => {
        onUnlock('secret-spy');
      }, 1200);
    }
  };

  return (
    <div className={isSplitLayout ? "w-full max-w-sm mx-auto" : "flex flex-col items-center justify-center p-4 min-h-screen"}>
      {/* Background Decorator Panels (Aesthetic, non-cluttering but only for standalone fallback view) */}
      {!isSplitLayout && (
        <>
          <div className="absolute top-6 left-6 hidden lg:flex items-center gap-2 text-xs font-mono text-slate-500 bg-slate-100/80 px-2.5 py-1 rounded-md border border-slate-200">
            <Cpu className="w-3.5 h-3.5 text-slate-400" />
            <span>CALC_ENGINE v4.2.1_STABLE</span>
          </div>

          <div className="absolute top-6 right-6 hidden lg:flex items-center gap-3">
            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-md transition-all border border-slate-200 bg-white"
              title={soundEnabled ? "Mute tactile clicks" : "Unmute tactile clicks"}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
            <div className="text-xs font-mono text-slate-500 bg-slate-100 px-2.5 py-1 rounded-md border border-slate-200">
              SECURE_PORT: 3000
            </div>
          </div>
        </>
      )}

      {/* Floating dynamic alert banner logic */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            className={`absolute ${isSplitLayout ? "top-4 left-4 right-4" : "top-24"} z-50 max-w-sm px-4 py-3 rounded-lg shadow-lg border text-sm font-sans flex items-center gap-3 ${
              codeModeActive 
                ? 'bg-slate-950 text-emerald-400 border-emerald-500/30 shadow-emerald-900/10' 
                : 'bg-white text-slate-800 border-slate-200 shadow-slate-200/50'
            }`}
          >
            <div className={`w-2 h-2 rounded-full ${codeModeActive ? 'bg-emerald-400 animate-pulse' : 'bg-blue-500'}`} />
            <p className="flex-1 font-medium text-xs leading-relaxed">{toastMessage}</p>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="w-full max-w-sm relative" id="normal-site">
        {/* Main Sleek Metal Calculator Frame */}
        <div className="bg-slate-800 border-4 border-slate-700/90 rounded-3xl shadow-2xl p-6 relative overflow-hidden">
          {/* Subtle Ambient Matte Shimmer Edge */}
          <div className="absolute inset-0 bg-gradient-to-tr from-slate-700/10 to-transparent pointer-events-none" />

          {/* Calculator Header & Controls */}
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-700">
            <div className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full bg-red-500/80" />
              <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/80" />
              <div className="w-2.5 h-2.5 rounded-full bg-green-500/80" />
              <span className="text-[10px] font-mono tracking-wider text-slate-300 ml-1.5 font-bold uppercase">BASIC CALC DECOY</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowHistory(!showHistory)}
                className={`p-1 rounded transition-colors ${showHistory ? 'text-blue-400 bg-slate-700' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/50'}`}
                title="View Calculation History"
              >
                <History className="w-4 h-4" />
              </button>
              <button
                onClick={() => {
                  handleClear();
                  showToast("Cleared active calculator register.");
                }}
                className="p-1 text-slate-400 hover:text-slate-200 rounded hover:bg-slate-700/50"
                title="Reset Workspace"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Calculator Screen Container */}
          <div className="bg-white border-b-4 border-slate-300 rounded-2xl p-4 mb-5 flex flex-col items-end justify-between min-h-[105px] relative overflow-hidden shadow-inner">
            <div className="absolute top-2 left-3 flex items-center gap-1">
              <AnimatePresence mode="wait">
                {codeModeActive && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    className="flex items-center gap-1 text-[9px] font-mono font-bold py-0.5 px-2 bg-emerald-50 border border-emerald-200 text-emerald-600 rounded-full animate-pulse animate-duration-1000"
                  >
                    <Key className="w-2.5 h-2.5" />
                    <span>CIPHER_READY</span>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Micro Math History Scroll */}
            <div className="text-slate-400 text-xs font-mono h-5 overflow-hidden text-right leading-5 select-all max-w-full truncate">
              {equation || calc.previousValue} {calc.operation ? calc.operation : ''}
            </div>

            {/* Main Primary display value */}
            <div className="text-slate-850 text-4xl font-mono tracking-tight font-semibold max-w-full select-all truncate">
              {calc.displayValue}
            </div>
          </div>

          {/* Interactive History Panel (Slid-down overlay) */}
          <AnimatePresence>
            {showHistory && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="absolute top-[170px] left-6 right-6 z-20 bg-slate-900 border border-slate-700 p-4 rounded-xl shadow-xl overflow-hidden"
              >
                <div className="flex justify-between items-center mb-2 border-b border-slate-800 pb-1.5">
                  <span className="text-[10px] font-mono uppercase text-slate-400 tracking-wider font-semibold">Previous Runs (Max 20)</span>
                  <button 
                    onClick={() => setCalc(p => ({ ...p, history: [] }))}
                    className="text-[9px] font-mono text-rose-400 bg-rose-500/10 border border-rose-500/20 px-1.5 py-0.5 rounded hover:bg-rose-500/25"
                  >
                    WIPE
                  </button>
                </div>
                <div className="max-h-[140px] overflow-y-auto space-y-1.5 text-right font-mono terminal-scrollbar pr-1">
                  {calc.history.length === 0 ? (
                    <div className="text-center py-6 text-xs text-slate-500 italic">No operations recorded yet</div>
                  ) : (
                    calc.history.map((h, i) => (
                      <div key={i} className="text-xs text-slate-300 hover:text-white border-b border-slate-800/40 pb-1 last:border-none">
                        {h}
                      </div>
                    ))
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Numeric Keys Grid */}
          <div className="grid grid-cols-4 gap-3 bg-transparent">
            {/* Row 1 */}
            <button
              onClick={handleClear}
              className="p-4 rounded-xl font-mono text-white bg-red-500 hover:bg-red-400 border border-red-600/30 transition-all flex items-center justify-center font-bold text-lg h-14 cursor-pointer"
            >
              C
            </button>
            <button
              onClick={handleToggleSign}
              className="p-4 rounded-xl font-mono text-white bg-slate-600 hover:bg-slate-500 border border-slate-700/30 transition-all flex items-center justify-center font-medium text-lg h-14 cursor-pointer"
            >
              ±
            </button>
            <button
              onClick={handlePercent}
              className="p-4 rounded-xl font-mono text-white bg-slate-600 hover:bg-slate-500 border border-slate-700/30 transition-all flex items-center justify-center font-medium text-lg h-14 cursor-pointer"
            >
              %
            </button>
            <button
              onClick={() => handleOperator('/')}
              className={`p-4 rounded-xl font-mono transition-all flex items-center justify-center text-xl h-14 cursor-pointer ${
                calc.operation === '/'
                  ? 'bg-amber-600 text-white shadow-lg border border-amber-400'
                  : 'bg-amber-500 hover:bg-amber-400 text-white border border-amber-600/30'
              }`}
            >
              ÷
            </button>

            {/* Row 2 */}
            <button
              onClick={() => handleNumber('7')}
              className="p-4 rounded-xl font-mono text-white bg-slate-600 hover:bg-slate-500 border border-slate-700/30 transition-all font-medium text-lg h-14 cursor-pointer"
            >
              7
            </button>
            <button
              onClick={() => handleNumber('8')}
              className="p-4 rounded-xl font-mono text-white bg-slate-600 hover:bg-slate-500 border border-slate-700/30 transition-all font-medium text-lg h-14 cursor-pointer"
            >
              8
            </button>
            <button
              onClick={() => handleNumber('9')}
              className="p-4 rounded-xl font-mono text-white bg-slate-600 hover:bg-slate-500 border border-slate-700/30 transition-all font-medium text-lg h-14 cursor-pointer"
            >
              9
            </button>
            <button
              onClick={() => handleOperator('*')}
              className={`p-4 rounded-xl font-mono transition-all flex items-center justify-center text-xl h-14 cursor-pointer ${
                calc.operation === '*'
                  ? 'bg-amber-600 text-white shadow-lg border border-amber-400'
                  : 'bg-amber-500 hover:bg-amber-400 text-white border border-amber-600/30'
              }`}
            >
              ×
            </button>

            {/* Row 3 */}
            <button
              onClick={() => handleNumber('4')}
              className="p-4 rounded-xl font-mono text-white bg-slate-600 hover:bg-slate-500 border border-slate-700/30 transition-all font-medium text-lg h-14 cursor-pointer"
            >
              4
            </button>
            <button
              onClick={() => handleNumber('5')}
              className="p-4 rounded-xl font-mono text-white bg-slate-600 hover:bg-slate-500 border border-slate-700/30 transition-all font-medium text-lg h-14 cursor-pointer"
            >
              5
            </button>
            <button
              onClick={() => handleNumber('6')}
              className="p-4 rounded-xl font-mono text-white bg-slate-600 hover:bg-slate-500 border border-slate-700/30 transition-all font-medium text-lg h-14 cursor-pointer"
            >
              6
            </button>
            <button
              onClick={() => handleOperator('-')}
              className={`p-4 rounded-xl font-mono transition-all flex items-center justify-center text-xl h-14 cursor-pointer ${
                calc.operation === '-'
                  ? 'bg-amber-600 text-white shadow-lg border border-amber-400'
                  : 'bg-amber-500 hover:bg-amber-400 text-white border border-amber-600/30'
              }`}
            >
              −
            </button>

            {/* Row 4 */}
            <button
              onClick={() => handleNumber('1')}
              className="p-4 rounded-xl font-mono text-white bg-slate-600 hover:bg-slate-500 border border-slate-700/30 transition-all font-medium text-lg h-14 cursor-pointer"
            >
              1
            </button>
            <button
              onClick={() => handleNumber('2')}
              className="p-4 rounded-xl font-mono text-white bg-slate-600 hover:bg-slate-500 border border-slate-700/30 transition-all font-medium text-lg h-14 cursor-pointer"
            >
              2
            </button>
            <button
              onClick={() => handleNumber('3')}
              className="p-4 rounded-xl font-mono text-white bg-slate-600 hover:bg-slate-500 border border-slate-700/30 transition-all font-medium text-lg h-14 cursor-pointer"
            >
              3
            </button>
            <button
              onClick={() => handleOperator('+')}
              className={`p-4 rounded-xl font-mono transition-all flex items-center justify-center text-xl h-14 cursor-pointer ${
                calc.operation === '+'
                  ? 'bg-amber-600 text-white shadow-lg border border-amber-400'
                  : 'bg-amber-500 hover:bg-amber-400 text-white border border-amber-600/30'
              }`}
            >
              +
            </button>

            {/* Row 5 */}
            <button
              onClick={() => handleNumber('0')}
              className="col-span-2 p-4 rounded-xl font-mono text-white bg-slate-600 hover:bg-slate-500 border border-slate-700/30 transition-all font-medium text-lg h-14 cursor-pointer"
            >
              0
            </button>
            <button
              onClick={handleDecimal}
              className="p-4 rounded-xl font-mono text-white bg-slate-600 hover:bg-slate-500 border border-slate-700/30 transition-all font-medium text-lg h-14 cursor-pointer"
            >
              .
            </button>
            <button
              onClick={handleCalculate}
              className="p-4 rounded-xl font-mono bg-emerald-500 hover:bg-emerald-400 text-white shadow-lg border border-emerald-600/30 transition-all font-bold text-xl h-14 cursor-pointer"
            >
              =
            </button>
          </div>

          <div className="flex justify-between items-center mt-4">
            <button
              onClick={handleBackspace}
              className="p-2.5 rounded-xl bg-slate-700 hover:bg-slate-600 text-slate-300 hover:text-white border border-slate-600/20 transition-all flex items-center gap-1 text-xs select-none cursor-pointer"
              title="Delete last digit"
            >
              <Delete className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>
            
            <button
              onClick={() => {
                showToast("System Help Info: I don't know why I added code mode. I dont think it does anything lol");
              }}
              className="p-2.5 rounded-xl text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
              title="System Help Information"
            >
              <HelpCircle className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Dynamic code mode activator */}
        <div className="mt-5 flex justify-center">
          <button
            onClick={handleToggleCodeModeLocal}
            className={`w-full max-w-sm px-5 py-3 rounded-2xl border font-semibold flex items-center justify-center gap-2.5 tracking-wide transition-all cursor-pointer ${
              codeModeActive
                ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 border-emerald-400 shadow-md shadow-emerald-500/20 scale-[0.98]'
                : 'bg-slate-200 hover:bg-slate-300 text-slate-800 border-slate-300 shadow shadow-slate-200/50 hover:scale-[1.01]'
            }`}
          >
            <Key className={`w-4 h-4 ${codeModeActive ? 'animate-bounce text-slate-950' : 'text-slate-600'}`} />
            <span>{codeModeActive ? 'Disable Code Mode' : 'Toggle Code Mode'}</span>
          </button>
        </div>

        {/* Mini helpful hint under the keypad */}
        <div className="mt-4 text-center select-none">
          <p className="text-[10px] font-mono text-slate-400 leading-relaxed font-bold">
            {codeModeActive 
              ? "🔑 I don't know why I added code mode. I dont think it does anything lol" 
              : '🔒 calculation mode active'}
          </p>
        </div>
      </div>
    </div>
  );
}
