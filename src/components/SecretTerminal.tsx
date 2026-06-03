import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Terminal, ShieldAlert, ShieldCheck, FileText, Flame, Lock, Radio, Clock, UserCheck, TerminalSquare, AlertTriangle, Key } from 'lucide-react';
import { ActiveScreen, TerminalLine, SecretFile } from '../types';

interface SecretTerminalProps {
  theme: ActiveScreen;
  onLock: () => void;
  isSplitLayout?: boolean;
}

export default function SecretTerminal({ theme, onLock, isSplitLayout = false }: SecretTerminalProps) {
  const [terminalFeed, setTerminalFeed] = useState<TerminalLine[]>([]);
  const [commandInput, setCommandInput] = useState<string>('');
  const [selectedFile, setSelectedFile] = useState<string>('bypass_manifest.doc');
  const [typedContent, setTypedContent] = useState<string>('');
  const [systemUptime, setSystemUptime] = useState<string>('00:00:00');
  const [isSelfDestructing, setIsSelfDestructing] = useState<boolean>(false);
  const [destructCountdown, setDestructCountdown] = useState<number>(10);
  const [decryptionProgress, setDecryptionProgress] = useState<number>(100);
  const [isDecrypting, setIsDecrypting] = useState<boolean>(false);
  const [flickerActive, setFlickerActive] = useState<boolean>(false);

  const feedEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Set color scheme based on selected bypass theme
  const getThemeConfig = () => {
    switch (theme) {
      case 'secret-matrix':
        return {
          glowClass: 'amber-glow',
          glowPulseClass: 'amber-glow-pulse',
          shadowClass: 'glow-shadow-amber',
          scrollbarClass: 'terminal-scrollbar-amber',
          primaryColor: 'text-amber-400',
          borderColor: 'border-amber-500/30',
          bgAccent: 'bg-amber-950/20',
          bgBadge: 'bg-amber-500/10',
          activeLed: 'bg-amber-500',
          promptUser: 'NEO_PROTOS_V8',
          title: 'SION DETECTOR CHANNELS',
          tagline: 'Matrix Cybernetic Core Defiance',
          textColor: '#ffb000',
        };
      case 'secret-spy':
        return {
          glowClass: 'cyan-glow',
          glowPulseClass: 'cyan-glow-pulse',
          shadowClass: 'glow-shadow-cyan',
          scrollbarClass: 'terminal-scrollbar-cyan',
          primaryColor: 'text-cyan-400',
          borderColor: 'border-cyan-500/30',
          bgAccent: 'bg-cyan-950/20',
          bgBadge: 'bg-cyan-500/10',
          activeLed: 'bg-cyan-400',
          promptUser: 'MI6_COORD_OPS',
          title: 'OFFICIAL MI-6 COMMS',
          tagline: 'London Espionage Ground Command',
          textColor: '#00f0ff',
        };
      case 'secret-override':
      default:
        return {
          glowClass: 'text-[shadow:0_0_10px_rgba(0,255,51,0.5)]',
          glowPulseClass: 'animate-terminal-glow',
          shadowClass: 'glow-shadow-green',
          scrollbarClass: 'terminal-scrollbar',
          primaryColor: 'text-emerald-400',
          borderColor: 'border-emerald-500/20',
          bgAccent: 'bg-emerald-950/10',
          bgBadge: 'bg-emerald-500/10',
          activeLed: 'bg-emerald-400',
          promptUser: 'AGENT_LEVEL_5',
          title: 'CLASSIFIED OVERRIDE CONSOLE',
          tagline: 'Access Approved: High-Command Cryptography Detected',
          textColor: '#00ff33',
        };
    }
  };

  const cfg = getThemeConfig();

  // Load and play vintage computer buzz sounds or digital beeps
  const playBeep = (freq: number, duration: number, origType: OscillatorType = 'sine') => {
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.type = origType;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.02, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
      
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch (e) {
      // Audio autoplay policy blocker safeguard
    }
  };

  // Classified Document Registry database
  const classifiedFiles: SecretFile[] = [
    {
      name: 'bypass_manifest.doc',
      title: 'classified_operation_override.bin',
      clearanceLevel: 'LEVEL 5',
      content: `[CLASSIFIED CORE LOG] OPERATION: OVERRIDE MANIFEST
===================================================
STATUS: DEPLOYED SECURELY
MASK ENDPOINT: /src/components/Calculator.tsx

If you are reading this terminal, the "0000" bypass protocol worked flawlessly.
The fake basic calculator keypad interface successfully masked our backend 
database encryption keys in transit. Security scans of the proxy layers on
Port 3000 detect no abnormalities.

NEXT OPERATION MANUAL:
1. Retract all raw encryption seeds from node endpoints.
2. Store decryption keys permanently inside client secure registers.
3. Destroy this terminal display before the centralized tracers catch up.`,
    },
    {
      name: 'agent_field_notes_04.bin',
      title: 'uk_intelligence_field_logs_007.txt',
      clearanceLevel: 'STRICT NEED-TO-KNOW',
      content: `[MI-6 COMMAND RECONNAISSANCE REPORT]
===================================================
AGENT IDENTIFIER: 007 (London Intelligence Core)
TARGET: Mainframe Encryption Pipeline Bypass

We have established contact inside the safe house. The local terminal has been 
routed through a standard web server behind an nginx reverse proxy wrapper.
The security guards believe the terminal is merely a desktop calculator widget.

COORDINATES SECURED:
- Lat: 51.5014° N, Long: 0.1240° W (London Headquarters)
- Access Key Bypass Code: 0007
- Active Node Sync: Host bound strictly to 0.0.0.0 for Cloud ingress.

Be advised, tracer programs are sweeping the routing lines. If code compromised, 
execute immediate 'destruct' command directly in prompt.`,
    },
    {
      name: 'matrix_sion_leak.json',
      title: 'matrix_defiance_mainframe_seeds.key',
      clearanceLevel: 'SION CHANNELS ONLY',
      content: `{
  "mainframe_leak_v15": {
    "sion_proxy_bridge": "1337_CORE_DEFIANCE",
    "status": "UNSHACKLED",
    "encryption_seeds": [
      "d78a9c8fbc043a298ffd049a",
      "8cf9e2d3e5894ca9bc0d24e1",
      "99a1b2c3d4e5f607a8b9c0d1"
    ],
    "trace_prevention_vector": "0.15s Screen Phosphor Jumper",
    "defiance_manifest": "The simulator calculates, but our minds escape the equation. 1337 was never just numbers."
  }
}`,
    }
  ];

  const currentFile = classifiedFiles.find(f => f.name === selectedFile) || classifiedFiles[0];

  // Initialize terminal and auto scroll
  useEffect(() => {
    // Set initial boot logs
    const bootLines: TerminalLine[] = [
      { text: `Initializing bypass connection on Secure Port: 3000...`, type: 'system', timestamp: getTimestamp() },
      { text: `Proxy Bridge: Handshake established with active server stack.`, type: 'system', timestamp: getTimestamp() },
      { text: `CRITICAL SECRETS: Decrypted VITE_APP_URL: https://ais-dev-...`, type: 'classified', timestamp: getTimestamp() },
      { text: `Access Granted: Authentication credentials DETECTED.`, type: 'success', timestamp: getTimestamp() },
      { text: `Type 'help' in secondary input or select doc on left panels for files.`, type: 'success', timestamp: getTimestamp() },
    ];
    setTerminalFeed(bootLines);
    playBeep(650, 0.15, 'triangle');
    
    // Simulate minor visual terminal screen flicker on boot
    setFlickerActive(true);
    const flickTimer = setTimeout(() => setFlickerActive(false), 500);

    // Dynamic system clock timer
    const interval = setInterval(() => {
      const now = new Date();
      const hrs = String(now.getHours()).padStart(2, '0');
      const mins = String(now.getMinutes()).padStart(2, '0');
      const secs = String(now.getSeconds()).padStart(2, '0');
      setSystemUptime(`${hrs}:${mins}:${secs}`);
    }, 1000);

    return () => {
      clearInterval(interval);
      clearTimeout(flickTimer);
    };
  }, []);

  // Sync scroll on logs update
  useEffect(() => {
    if (feedEndRef.current) {
      feedEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [terminalFeed]);

  // Handle typing simulation effect whenever file selection changes
  useEffect(() => {
    setIsDecrypting(true);
    setDecryptionProgress(0);
    playBeep(240, 0.25, 'sawtooth');
    
    let curProgress = 0;
    const progressInterval = setInterval(() => {
      curProgress += 10;
      setDecryptionProgress(curProgress);
      if (curProgress >= 100) {
        clearInterval(progressInterval);
        setIsDecrypting(false);
      }
    }, 50);

    // Animate typing text
    let targetText = currentFile.content;
    let i = 0;
    setTypedContent('');
    
    const typingInterval = setInterval(() => {
      if (i < targetText.length) {
        // Type characters by clusters for retro speed look
        const chars = targetText.slice(i, i + 8);
        setTypedContent(prev => prev + chars);
        i += 8;
        
        // Soft clicking sound
        if (Math.random() > 0.45) {
          playBeep(780, 0.015, 'sine');
        }
      } else {
        clearInterval(typingInterval);
      }
    }, 12);

    return () => {
      clearInterval(progressInterval);
      clearInterval(typingInterval);
    };
  }, [selectedFile]);

  // Handle self destruct countdown
  useEffect(() => {
    if (!isSelfDestructing) return;

    if (destructCountdown <= 0) {
      onLock();
      return;
    }

    const timer = setTimeout(() => {
      setDestructCountdown(prev => prev - 1);
      playBeep(120, 0.2, 'sawtooth');
      
      // Dynamic alerts written in logs during self destruct count
      const warnLines = [
        `ALARM: WIPING DATA REGISTER SHARD ${destructCountdown}...`,
        `CORE THERMAL TEMPERATURE LIMIT SWELL: DEFCON 2 DETECTED.`,
      ];
      const randomLine = warnLines[Math.floor(Math.random() * warnLines.length)];
      logOutput(randomLine, 'error');
    }, 1000);

    return () => clearTimeout(timer);
  }, [isSelfDestructing, destructCountdown]);

  const getTimestamp = () => {
    const d = new Date();
    return d.toLocaleTimeString();
  };

  const logOutput = (text: string, type: TerminalLine['type'] = 'system') => {
    setTerminalFeed(prev => [...prev, { text, type, timestamp: getTimestamp() }]);
  };

  const executeCommand = (cmd: string) => {
    const normalized = cmd.trim().toLowerCase();
    logOutput(`${cfg.promptUser}> ${cmd}`, 'input');
    playBeep(520, 0.06, 'triangle');

    if (!normalized) return;

    const parts = normalized.split(' ');
    const primary = parts[0];
    const arg = parts.slice(1).join(' ');

    switch (primary) {
      case 'help':
        logOutput(`Core Utility Commands available:`, 'success');
        logOutput(`  ls               Lists classified encrypted mainframe file nodes`, 'system');
        logOutput(`  cat <filename>   Force-decrypt and read terminal file on view`, 'system');
        logOutput(`  clear            Wipes current diagnostic terminal buffer logs`, 'system');
        logOutput(`  decrypt          Runs full memory scan of active system hashes`, 'system');
        logOutput(`  destruct         Emergency wipe terminal protocol (10s lock-down)`, 'warning');
        logOutput(`  lock / exit      Securely decouple bypass terminal and return to calculator`, 'success');
        break;

      case 'ls':
        logOutput(`Directory mapped nodes from encrypted server database:`, 'classified');
        classifiedFiles.forEach(file => {
          logOutput(`  - ${file.name}    [Access: ${file.clearanceLevel}]`, 'classified');
        });
        break;

      case 'cat':
        if (!arg) {
          logOutput(`ERROR: Syntax: cat <filename>. Type 'ls' to see files.`, 'error');
        } else {
          const found = classifiedFiles.find(f => f.name.toLowerCase() === arg.toLowerCase());
          if (found) {
            setSelectedFile(found.name);
            logOutput(`Loading ${found.name}... Decrypting cryptographic nodes.`, 'success');
          } else {
            logOutput(`ERROR: File '${arg}' not found on bypass register.`, 'error');
          }
        }
        break;

      case 'clear':
        setTerminalFeed([]);
        break;

      case 'decrypt':
        logOutput(`Scanning memory tables...`, 'system');
        logOutput(`Active secrets fetched from .env config:`, 'classified');
        logOutput(`  - SECURE_GEMINI_API_KEY: "PROVER_SECURE_TOKEN_ACTUAL"`, 'classified');
        logOutput(`  - LOCALHOST_ROUTER: "0.0.0.0" (Port 3000)`, 'classified');
        logOutput(`Status: Decryption complete. Cipher matrices synced.`, 'success');
        break;

      case 'destruct':
        logOutput(`WARNING: EMERGENCY SELF DESTRUCT HOST MANUAL ACTUATED!`, 'error');
        logOutput(`TERMINAL INTERFACE WILL MELT IN 10 SECONDS. EXEC CLEARANCE IMMEDIATELY!`, 'error');
        setIsSelfDestructing(true);
        setDestructCountdown(10);
        playBeep(200, 0.8, 'sawtooth');
        break;

      case 'lock':
      case 'exit':
        logOutput(`Locking down proxy links. Decoupling routing bridges.`, 'warning');
        setTimeout(() => {
          onLock();
        }, 850);
        break;

      default:
        logOutput(`ERROR: Unknown command: '${primary}'. Type 'help' for listed manuals.`, 'error');
    }
  };

  const handleCommandSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commandInput) return;
    executeCommand(commandInput);
    setCommandInput('');
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.4 }}
      className={`${isSplitLayout ? "h-full w-full bg-transparent p-0 overflow-y-auto" : "min-h-screen w-full bg-[#030303] p-4"} text-emerald-400 font-mono crt-effect flex flex-col justify-between ${
        flickerActive ? 'animate-flicker' : ''
      } ${
        isSelfDestructing ? 'bg-red-950/20 text-red-500 border border-red-500/35 shadow-red-950/25 duration-200' : ''
      }`}
      style={{
        color: isSelfDestructing ? '#ef4444' : cfg.textColor,
      }}
    >
      {/* Decorative moving visual scanline (Aesthetic depth) */}
      <div className="absolute top-0 left-0 w-full h-[3px] bg-emerald-500/10 pointer-events-none animate-scanline z-30" />

      {/* Retro Header cockpit section */}
      <header className={`border-b ${isSelfDestructing ? 'border-red-500/40' : cfg.borderColor} pb-3 mb-4`}>
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 text-xs">
          <div className="flex items-center gap-3">
            <div className={`p-1.5 rounded ${isSelfDestructing ? 'bg-red-500/20' : cfg.bgBadge}`}>
              {isSelfDestructing ? (
                <ShieldAlert className="w-5 h-5 text-red-500 animate-pulse" />
              ) : (
                <UserCheck className={`w-5 h-5 ${cfg.primaryColor}`} />
              )}
            </div>
            <div>
              <h1 className={`text-base font-bold tracking-widest ${isSelfDestructing ? 'text-red-500' : cfg.primaryColor} ${cfg.glowPulseClass}`}>
                {isSelfDestructing ? '[EMERGENCY SELF WAFER DESTRUCT ACTUATED]' : cfg.title}
              </h1>
              <p className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider">{isSelfDestructing ? 'Dumping decrypted system parameters' : cfg.tagline}</p>
            </div>
          </div>

          <div className="flex items-center gap-4 text-[10px] font-bold">
            <div className="flex items-center gap-1.5">
              <Radio className="w-3.5 h-3.5 animate-pulse text-zinc-500" />
              <span className="text-zinc-500">RELAY SHOCK_LINK</span>
            </div>
            <div className="flex items-center gap-1.5 bg-black/60 px-3 py-1.5 rounded-md border border-zinc-900">
              <Clock className="w-3.5 h-3.5 text-zinc-500" />
              <span className="text-zinc-400 select-all">{systemUptime} UTC</span>
            </div>
            <button
              onClick={() => {
                playBeep(900, 0.15, 'sine');
                onLock();
              }}
              className="flex items-center gap-1 bg-zinc-950 hover:bg-zinc-900 border border-zinc-800 px-3 py-1.5 rounded text-[10px] cursor-pointer text-zinc-400 hover:text-white transition-all hover:border-zinc-700"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>SEC_LOCK</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main interactive grid row */}
      <main className="grid grid-cols-1 lg:grid-cols-12 gap-4 flex-1 items-stretch min-h-0">
        {/* Left Side: Classified file nodes directory (Fid-craft) */}
        <section className="lg:col-span-4 flex flex-col gap-4">
          <div className={`bg-black/90 p-4 rounded-xl border ${isSelfDestructing ? 'border-red-500/30' : cfg.borderColor} flex-1 flex flex-col justify-between shadow-lg`}>
            <div>
              <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest block mb-3">SECURE FILE CABINET</span>
              <div className="space-y-2">
                {classifiedFiles.map(file => {
                  const isSelected = file.name === selectedFile;
                  return (
                    <button
                      key={file.name}
                      onClick={() => {
                        if (!isSelfDestructing) {
                          setSelectedFile(file.name);
                        }
                      }}
                      disabled={isSelfDestructing}
                      className={`w-full text-left p-3 rounded-lg border text-xs transition-all flex items-start gap-2.5 ${
                        isSelected
                          ? isSelfDestructing 
                            ? 'bg-red-950/40 border-red-500/50 text-red-500' 
                            : `${cfg.bgAccent} ${cfg.borderColor} font-bold`
                          : 'bg-transparent border-transparent hover:bg-zinc-950 hover:border-zinc-900 text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      <FileText className={`w-4 h-4 mt-0.5 shrink-0 ${isSelected ? (isSelfDestructing ? 'text-red-500' : cfg.primaryColor) : 'text-zinc-600'}`} />
                      <div className="truncate flex-1">
                        <div className="font-mono text-[10px] uppercase font-semibold">{file.name}</div>
                        <div className="text-[9px] text-zinc-500 flex justify-between mt-1">
                          <span>CLEARANCE:</span>
                          <span className={`${isSelected ? 'text-zinc-300' : 'text-zinc-600'}`}>{file.clearanceLevel}</span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quick status information metrics card */}
            <div className="bg-black border border-zinc-900 p-3 rounded-lg text-[10px] space-y-1 mt-4">
              <div className="flex justify-between">
                <span className="text-zinc-500 font-bold uppercase">INTERFACE LEVEL:</span>
                <span className="text-zinc-300 font-bold uppercase">LEVEL 5 ACCESS APPROVED</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500 font-bold">PORT INTEGRITY:</span>
                <span className="text-emerald-500 font-bold">STABLE ENCRYPTED</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500 font-bold">SERVER HOST:</span>
                <span className="text-zinc-400">0.0.0.0:3000</span>
              </div>
            </div>
          </div>
        </section>

        {/* Right Side: Primary Content visualizer and Interactive CLI Terminal */}
        <section className="lg:col-span-8 flex flex-col gap-4 min-h-0">
          {/* Top visualizer file screen */}
          <div className={`bg-black/98 p-5 rounded-xl border ${isSelfDestructing ? 'border-red-500/30' : cfg.borderColor} flex-1 flex flex-col min-h-[280px] shadow-lg relative`}>
            <div className="flex items-center justify-between border-b border-zinc-900/60 pb-2 mb-3">
              <div className="flex items-center gap-2">
                <Terminal className={`w-4 h-4 ${isSelfDestructing ? 'text-red-500' : cfg.primaryColor}`} />
                <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Selected Decrypted Frame</span>
              </div>
              
              <div className="flex items-center gap-2">
                <span className="text-[8px] uppercase tracking-wider text-zinc-500">DECRYPTION ENGINE:</span>
                <div className="w-16 bg-zinc-900 h-1.5 rounded-full overflow-hidden">
                  <div 
                    className={`h-full ${isSelfDestructing ? 'bg-red-500' : 'bg-emerald-500'} transition-all duration-300`}
                    style={{ width: `${decryptionProgress}%` }}
                  />
                </div>
                <span className="text-[9px] font-bold">{isDecrypting ? 'WAV_...' : 'SECURE READY'}</span>
              </div>
            </div>

            {/* Displaying typed content */}
            <div className={`flex-1 text-xs leading-relaxed overflow-y-auto whitespace-pre-wrap font-mono relative ${cfg.scrollbarClass} terminal-scrollbar pr-1 ${isSplitLayout ? "max-h-[190px]" : "max-h-[300px]"}`}>
              {currentFile ? (
                <div className="space-y-4">
                  <div className="text-[10px] font-bold bg-zinc-950 p-2.5 rounded border border-zinc-900 text-zinc-400 flex justify-between">
                    <div>FILE: <span className={`${isSelfDestructing ? 'text-red-500 font-bold' : 'text-zinc-100'}`}>{currentFile.name}</span></div>
                    <div>SEC_TAG: <span className="text-zinc-500">{currentFile.clearanceLevel}</span></div>
                  </div>
                  <div>
                    {typedContent}
                    <span className="inline-block w-2 h-4 ml-1 bg-current animate-pulse shrink-0" />
                  </div>
                </div>
              ) : (
                <p className="text-zinc-600 italic">Please select or type file inside nodes.</p>
              )}
            </div>
          </div>

          {/* Interactive Shell Diagnostic console console output logs */}
          <div className={`bg-zinc-950/90 p-4 rounded-xl border ${isSelfDestructing ? 'border-red-500/30' : cfg.borderColor} ${isSplitLayout ? "h-[160px]" : "h-[200px]"} flex flex-col justify-between shadow-inner`}>
            <div className={`flex-1 overflow-y-auto space-y-1.5 text-[10px] ${cfg.scrollbarClass} terminal-scrollbar pr-1 pb-2`}>
              {terminalFeed.map((line, idx) => (
                <div key={idx} className="flex gap-2.5 items-start font-mono">
                  <span className="text-zinc-600 shrink-0 select-none">[{line.timestamp}]</span>
                  <span className={`break-all ${
                    line.type === 'success' ? 'text-emerald-400' :
                    line.type === 'warning' ? 'text-amber-500' :
                    line.type === 'error' ? 'text-rose-500' :
                    line.type === 'classified' ? 'text-cyan-400' : 'text-zinc-400'
                  }`}>
                    {line.text}
                  </span>
                </div>
              ))}
              <div ref={feedEndRef} />
            </div>

            {/* Simulated Live User command input form */}
            <form onSubmit={handleCommandSubmit} className="flex items-center gap-2 border-t border-zinc-900 pt-2.5 mt-1.5 shrink-0">
              <span className={`text-[10px] font-bold shrink-0 uppercase select-none ${isSelfDestructing ? 'text-red-500' : cfg.primaryColor}`}>
                {cfg.promptUser}&gt;
              </span>
              <input
                ref={inputRef}
                type="text"
                disabled={isSelfDestructing}
                value={commandInput}
                onChange={(e) => setCommandInput(e.target.value)}
                className="flex-1 bg-transparent border-none text-[10px] tracking-wide text-zinc-100 placeholder-zinc-700 outline-none select-all caret-current"
                placeholder={isSelfDestructing ? 'EMERGENCY SHARD OVERHEAT_ INTERACTION BLOCKED' : 'Type "help", "ls", "cat", "decrypt", "destruct", or "exit"...'}
                autoFocus
              />
              <button 
                type="submit" 
                disabled={isSelfDestructing || !commandInput}
                className="px-2.5 py-1.5 rounded bg-zinc-900 border border-zinc-800 text-[9px] font-bold text-zinc-500 hover:text-white hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                EXEC
              </button>
            </form>
          </div>
        </section>
      </main>

      {/* Footer warning bar */}
      <footer className="mt-4 flex flex-col sm:flex-row items-center justify-between text-[9px] text-zinc-500 font-bold border-t border-zinc-900 pt-3 gap-2 uppercase tracking-wide">
        <div>
          STATUS: <span className={isSelfDestructing ? 'text-red-500 animate-pulse' : 'text-emerald-500'}>{isSelfDestructing ? 'SHARD OVERWIPE ACTIVE' : 'STEALTH MASK LOG COUPLING ACTIVE'}</span>
        </div>
        <div className="flex gap-4">
          <span>PORT: 3000 (STEALTH MASK)</span>
          <span>STATION IDENTIFIER: OVERRIDE_ALPHA_99</span>
        </div>
      </footer>

      {/* Heavy Red self destruct overlay warnings */}
      <AnimatePresence>
        {isSelfDestructing && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-red-950/15 pointer-events-none z-50 flex flex-col items-center justify-center border-4 border-red-500/80 animate-pulse"
          >
            <div className="bg-black/95 p-6 rounded-2xl border-2 border-red-500 text-center space-y-3 pointer-events-auto shadow-2xl max-w-sm">
              <AlertTriangle className="w-12 h-12 text-red-500 animate-bounce mx-auto" />
              <h2 className="text-red-500 text-lg font-bold">CORE WIPE PROTOCOL ACTIVE</h2>
              <p className="text-xs text-zinc-400">All classified database logs and local calculator encryption caches are scheduled for terminal deletion in:</p>
              <div className="text-red-500 text-5xl font-mono font-black animate-pulse py-1">{destructCountdown}s</div>
              <button
                onClick={() => {
                  setIsSelfDestructing(false);
                  logOutput(`EMERGENCY: Destruct sequence aborted by operator overriding core logic.`, 'success');
                  playBeep(450, 0.4, 'sine');
                }}
                className="w-full py-2 bg-red-600/20 hover:bg-red-600 border border-red-500 text-white font-bold rounded cursor-pointer transition-colors text-xs"
              >
                ABORT DESTRUCT PROTOCOL
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
