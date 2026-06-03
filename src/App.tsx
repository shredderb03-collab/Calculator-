import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import Calculator from './components/Calculator';
import SecretTerminal from './components/SecretTerminal';
import CoolLinks from './components/CoolLinks';
import { ActiveScreen } from './types';

export default function App() {
  const [activeScreen, setActiveScreen] = useState<ActiveScreen>('normal');
  const [codeModeActive, setCodeModeActive] = useState<boolean>(false);

  return (
    <div 
      className={`min-h-screen w-full flex flex-col justify-center items-center antialiased selection:bg-emerald-500/20 selection:text-emerald-300 relative transition-all duration-500 ${
        activeScreen === 'normal' ? 'bg-slate-100' : ''
      }`}
      style={
        activeScreen !== 'normal'
          ? {
              backgroundImage: "url('https://img.freepik.com/free-vector/black-spotty-design_1409-9932.jpg?semt=ais_hybrid&w=740&q=80')",
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              backgroundRepeat: 'no-repeat',
              backgroundAttachment: 'fixed'
            }
          : undefined
      }
    >
      <AnimatePresence mode="wait">
        {activeScreen === 'normal' ? (
          <motion.div
            key="calculator-view"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.3 }}
            className="w-full min-h-screen flex items-center justify-center py-8 px-4"
          >
            <div className="w-full max-w-sm">
              <Calculator
                onUnlock={(type) => setActiveScreen(type)}
                onCodeModeToggle={(active) => setCodeModeActive(active)}
                codeModeActive={codeModeActive}
                isSplitLayout={false}
              />
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="terminal-view"
            initial={{ opacity: 0, scale: 1.02 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="w-full min-h-screen p-2 md:p-6 lg:p-8 flex items-center justify-center bg-black/40 backdrop-blur-sm"
          >
            <div className="w-full max-w-6xl h-auto max-h-[95vh] md:max-h-[90vh] bg-black/95 md:bg-black/90 border-4 border-slate-900/95 rounded-3xl shadow-2xl relative overflow-y-auto flex flex-col p-4 md:p-6 backdrop-blur-md scrollbar-thin">
              {activeScreen === 'secret-override' ? (
                <CoolLinks
                  onBack={() => {
                    setActiveScreen('normal');
                    setCodeModeActive(false);
                  }}
                />
              ) : (
                <SecretTerminal
                  theme={activeScreen}
                  onLock={() => {
                    setActiveScreen('normal');
                    setCodeModeActive(false);
                  }}
                  isSplitLayout={true}
                />
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
