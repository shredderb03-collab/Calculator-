import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ExternalLink, 
  Copy, 
  Check, 
  Search, 
  Globe, 
  ArrowLeft, 
  Sparkles,
  Gamepad2,
  Trophy,
  Flame,
  Zap,
  LogOut,
  Play
} from 'lucide-react';

interface LinkItem {
  url: string;
  name: string;
  category: 'contentkeeper' | 'tanenbaum' | 'xylora' | 'proxy' | 'other';
  status: 'online' | 'routing' | 'latent';
  ping: number;
}

interface CoolLinksProps {
  onBack: () => void;
}

const ALL_LINKS: LinkItem[] = [
  { url: 'https://imdoingmywork.bryankrawetz.com/', name: 'Cool Cove', category: 'proxy', status: 'online', ping: 34 },
  { url: 'https://myteacherhatesme.dnswish.com/', name: 'MyTeacherHatesMe Portal', category: 'proxy', status: 'online', ping: 42 },
  { url: 'https://igotallfs.hosts.name/', name: 'IGotAllFs Registry', category: 'proxy', status: 'online', ping: 29 },
  { url: 'https://mymomleftme.fppagos.com/', name: 'MyMomLeftMe Proxy Node', category: 'proxy', status: 'online', ping: 51 },
  { url: 'https://shopping.elemporio.ar/', name: 'ElEmporio Shopping Bypass', category: 'other', status: 'online', ping: 88 },
  { url: 'https://smartbio.elemporio.ar/', name: 'ElEmporio SmartBio Gateway', category: 'other', status: 'online', ping: 91 },
  { url: 'https://triplet.elemporio.ar/', name: 'ElEmporio Triplet Link', category: 'other', status: 'online', ping: 76 },
  { url: 'https://cipher.tanenbaumchat.org/', name: 'TanenbaumCHAT Cipher Crypt', category: 'tanenbaum', status: 'online', ping: 18 },
  { url: 'https://greenlight.tanenbaumchat.org/', name: 'TanenbaumCHAT Greenlight Bypass', category: 'tanenbaum', status: 'online', ping: 22 },
  { url: 'https://triplet.tanenbaumchat.org/', name: 'TanenbaumCHAT Triplet Terminal', category: 'tanenbaum', status: 'online', ping: 19 },
  { url: 'https://chat.fastresponseit.co.uk/', name: 'FastResponseIT Chat Core', category: 'other', status: 'online', ping: 63 },
  { url: 'https://triplet.fastresponseit.co.uk/', name: 'FastResponseIT Triplet Node', category: 'other', status: 'online', ping: 67 },
  { url: 'https://studenteducationfund.org.0x44.info', name: 'Student Education Fund (0x44)', category: 'other', status: 'online', ping: 48 },
  { url: 'https://studenteducationfund.org.gamalabs.net', name: 'Student Education Fund (GamaLabs)', category: 'other', status: 'online', ping: 53 },
  { url: 'https://studenteducationfund.org.sipconsole.xyz', name: 'Student Education Fund (SipConsole)', category: 'other', status: 'online', ping: 40 },
  { url: 'https://xyloraisthebest.gandhinagar.com', name: 'Xylora Cave Gandhi Peak Mirror', category: 'xylora', status: 'online', ping: 45 },
  { url: 'https://ck.gen1.srivaishnavam.org.au', name: 'ContentKeeper Generation 1 Node', category: 'contentkeeper', status: 'online', ping: 54 },
  { url: 'https://ck.gen2.art-motel.com', name: 'ContentKeeper Generation 2 Node', category: 'contentkeeper', status: 'online', ping: 58 },
  { url: 'https://ck.gen3.parcomunica.com', name: 'ContentKeeper Generation 3 Node', category: 'contentkeeper', status: 'online', ping: 62 },
  { url: 'https://ck.contentkeeper1.ekocleaner.ro', name: 'CK ContentKeeper Node Alpha', category: 'contentkeeper', status: 'online', ping: 71 },
  { url: 'https://ck.contentkeeper2.forever-20.com', name: 'CK ContentKeeper Node Beta', category: 'contentkeeper', status: 'online', ping: 75 },
  { url: 'https://ck.contentkeeper3.radioimpactfm.ro', name: 'CK ContentKeeper Node Gamma', category: 'contentkeeper', status: 'online', ping: 79 },
  { url: 'https://content.keeper1.meridiano.com.br', name: 'Meridiano Content Keeper Gateway', category: 'contentkeeper', status: 'online', ping: 83 },
  { url: 'https://content.keeper2.savenewport.com', name: 'SaveNewport Content Keeper Node', category: 'contentkeeper', status: 'online', ping: 81 },
  { url: 'https://xylora.rustyfoundation.com/', name: 'Xylora Cave Rusty-Core Tunnel', category: 'xylora', status: 'online', ping: 31 },
  { url: 'https://buyingmo.buymojatom.com/', name: 'BuyingMo Active Proxy', category: 'proxy', status: 'online', ping: 49 },
  { url: 'https://xylora.bostoncareercounselor.com/', name: 'Xylora Cave Boston Main Mirror', category: 'xylora', status: 'online', ping: 38 },
  { url: 'https://xylora.rcdx93.net/', name: 'Xylora Cave Secure RCDX93 Port', category: 'xylora', status: 'online', ping: 27 },
  { url: 'https://bake.bakeryos.net', name: 'Bake BakeryOS Core', category: 'other', status: 'online', ping: 39 },
  { url: 'https://sploy.pollsvspoly.com/', name: 'Sploy PollsVsPoly Portal', category: 'other', status: 'online', ping: 43 },
  { url: 'https://yofu.c.ck.taii.toysland.hk/', name: 'Yofu Toysland HK Pipeline', category: 'other', status: 'online', ping: 95 },
  { url: 'https://freezenova.club', name: 'FreezeRay', category: 'other', status: 'online', ping: 35 }
];

export default function CoolLinks({ onBack }: CoolLinksProps) {
  const [introState, setIntroState] = useState<'animating' | 'completed'>('animating');
  const [loadPercentage, setLoadPercentage] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'contentkeeper' | 'tanenbaum' | 'xylora' | 'proxy' | 'other'>('all');
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  // Loading progression triggers transitions (Game Start)
  useEffect(() => {
    if (introState === 'completed') return;

    let currentProgress = 0;
    const interval = setInterval(() => {
      currentProgress += Math.floor(Math.random() * 12) + 6;
      if (currentProgress >= 100) {
        currentProgress = 100;
        setLoadPercentage(currentProgress);
        clearInterval(interval);
        setTimeout(() => {
          setIntroState('completed');
        }, 500);
      } else {
        setLoadPercentage(currentProgress);
      }
    }, 80);

    return () => clearInterval(interval);
  }, [introState]);

  const handleCopy = (url: string, index: number) => {
    navigator.clipboard.writeText(url);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const filteredLinks = ALL_LINKS.filter(link => {
    const matchesSearch = link.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          link.url.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || link.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="w-full text-white font-sans flex flex-col justify-between h-full bg-transparent min-h-0">
      <AnimatePresence mode="wait">
        {introState === 'animating' ? (
          <motion.div
            key="splash-screen"
            initial={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            className="flex-1 flex flex-col items-center justify-center py-10 text-center relative"
          >
            {/* Ambient retro glowing ring background */}
            <div className="absolute inset-0 bg-radial-gradient from-pink-500/10 via-transparent to-transparent opacity-40 pointer-events-none" />
            
            <motion.div
              initial={{ opacity: 0, scale: 0.8, rotate: -5 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              transition={{ delay: 0.1, duration: 0.6, type: 'spring' }}
              className="mb-6 relative w-36 h-36 rounded-3xl overflow-hidden border-4 border-emerald-400 shadow-[0_0_40px_rgba(16,185,129,0.5)] bg-slate-900 flex items-center justify-center group"
            >
              <img 
                src="/src/assets/images/cool_85_icon_1780460330559.png" 
                alt="Cool_85 Game Icon"
                className="w-full h-full object-cover transition-all duration-700 group-hover:scale-110"
                referrerPolicy="no-referrer"
              />
              <div className="absolute -inset-1 rounded-3xl border-2 border-dashed border-emerald-400/40 animate-spin animate-duration-10000 pointer-events-none" />
              <div className="absolute top-2 left-2 bg-rose-500 text-white font-black px-1.5 py-0.5 rounded text-[8px] uppercase select-none animate-bounce">
                HOT
              </div>
            </motion.div>

            <motion.div
              initial={{ letterSpacing: '0.1em' }}
              animate={{ letterSpacing: '0.2em' }}
              transition={{ duration: 1.2, repeat: Infinity, repeatType: 'reverse' }}
              className="text-xs text-emerald-400 uppercase font-black tracking-widest mb-1.5 flex items-center gap-1"
            >
              <Gamepad2 className="w-4 h-4 text-emerald-400 animate-spin animate-duration-3000" />
              <span>LAUNCHING ARCADE LOBBY</span>
            </motion.div>

            <h2 className="text-2xl md:text-3xl font-extrabold text-white uppercase tracking-tight mb-2">
              Shredder
            </h2>
            
            <p className="text-xs text-zinc-300 mb-8 max-w-sm select-none font-bold">
              Shredder verified. Preparing server link feed...
            </p>

            <div className="w-64 max-w-xs bg-slate-900 border-2 border-emerald-500/30 rounded-full h-5 p-0.5 overflow-hidden relative shadow-lg">
              <motion.div 
                className="h-full bg-gradient-to-r from-emerald-400 to-teal-400 rounded-full shadow-[0_0_12px_rgba(16,185,129,0.8)]"
                style={{ width: `${loadPercentage}%` }}
                layoutId="loaderBar"
              />
              <div className="absolute inset-0 flex items-center justify-center text-[10px] font-black text-white drop-shadow-[0_1.5px_1 px_rgba(0,0,0,0.9)]">
                {loadPercentage}% LOADED
              </div>
            </div>

            <div className="mt-6 flex items-center gap-1.5 text-[10px] text-zinc-400 font-bold uppercase">
              <Flame className="w-4 h-4 text-rose-500 animate-pulse" />
              <span>Unlock complete! Play now</span>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="links-display-panel"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            className="flex-1 flex flex-col justify-between h-full"
          >
            {/* Custom Game Site Header Banner Block */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b-2 border-slate-800 pb-4 mb-4 gap-4">
              <div className="flex items-center gap-3 w-full md:w-auto">
                <motion.button 
                  onClick={onBack}
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  className="flex items-center gap-1 px-3 py-2 text-xs font-black bg-rose-600 hover:bg-rose-700 text-white rounded-xl shadow-lg hover:shadow-rose-600/30 active:scale-95 transition-all cursor-pointer border-2 border-black uppercase"
                >
                  <ArrowLeft className="w-3.5 h-3.5 stroke-[3px]" />
                  <span>EXIT HUB</span>
                </motion.button>
                
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl overflow-hidden border-2 border-emerald-400 shrink-0 shadow-[0_0_15px_rgba(16,185,129,0.4)]">
                    <img 
                      src="/src/assets/images/cool_85_icon_1780460330559.png" 
                      alt="Cool_85 Small Icon"
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div>
                    <h1 className="text-lg md:text-xl font-extrabold tracking-tight text-white flex items-center gap-1.5 select-none leading-none">
                      <Gamepad2 className="w-5 h-5 text-emerald-400 animate-bounce" />
                      <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-amber-300 bg-clip-text text-transparent uppercase font-black">Theodore The Chimpmunk Arcade Portal</span>
                    </h1>
                    <p className="text-[10px] text-zinc-400 font-extrabold select-none tracking-wider uppercase mt-1">
                      Welcome to Theodore The Chimpmunk links that I found. Click HERE to enter any portal.
                    </p>
                  </div>
                </div>
              </div>

              {/* Minimal stats row to look like a game hub */}
              <div className="flex items-center gap-2.5 w-full md:w-auto self-end md:self-center">
                <span className="bg-emerald-500 text-black text-[9px] font-black px-2 py-1 rounded-lg uppercase tracking-wider shadow-sm flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-black rounded-full animate-ping" />
                  <span>PLAYERS ACTIVE: 18,302</span>
                </span>
                <span className="bg-amber-400 text-black text-[9px] font-black px-2 py-1 rounded-lg uppercase tracking-wider shadow-sm flex items-center gap-1">
                  <Trophy className="w-3 h-3 text-black" />
                  <span>SHREDDER DECK</span>
                </span>
              </div>
            </div>

            {/* Portal Store / Link Catalog layout */}
            <div className="flex-1 flex flex-col min-h-0 bg-transparent rounded-2xl relative">
              
              {/* Header-like search selector to look like a game list filter */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-3 mb-4 shrink-0">
                <div className="md:col-span-4 relative">
                  <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-2.5" />
                  <input 
                    type="text" 
                    placeholder="Search arcade portals..." 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full bg-white border-2 border-black rounded-xl py-2 pl-10 pr-4 text-xs font-bold text-black placeholder-zinc-500 focus:outline-none focus:ring-4 focus:ring-emerald-400/30 transition-all shadow-md"
                  />
                </div>

                <div className="md:col-span-8 flex flex-wrap gap-1 items-center justify-start md:justify-end">
                  {(['all', 'contentkeeper', 'tanenbaum', 'xylora', 'proxy', 'other'] as const).map((cat) => (
                    <motion.button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      whileHover={{ scale: 1.05, y: -1 }}
                      whileTap={{ scale: 0.95 }}
                      className={`px-3 py-1.5 rounded-xl text-[9px] font-black uppercase transition-all tracking-wider border-2 ${
                        selectedCategory === cat 
                          ? 'bg-emerald-400 text-black border-black shadow-[0_3px_0_#000] translate-y-[-2px]' 
                          : 'bg-zinc-900 text-zinc-400 border-zinc-800 hover:text-white hover:border-zinc-700'
                      } cursor-pointer`}
                    >
                      {cat === 'all' ? '🎮 ALL PORTS' : cat}
                    </motion.button>
                  ))}
                </div>
              </div>

              {/* Game Cards Directory layout with BLACK text on game blocks */}
              <div className="flex-1 overflow-y-auto pr-1 py-1 space-y-4 terminal-scrollbar max-h-[52vh] sm:max-h-[58vh] md:max-h-[62vh] select-text">
                <AnimatePresence mode="popLayout">
                  {filteredLinks.length === 0 ? (
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="text-center py-20 text-zinc-400 select-none font-bold"
                    >
                      👾 No matching high-score portals found!
                    </motion.div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {filteredLinks.map((link, idx) => (
                        <motion.div
                          layout
                          initial={{ opacity: 0, y: 15 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          transition={{ duration: 0.2, ease: 'easeOut' }}
                          key={link.url}
                          className="bg-white border-3 border-black rounded-3xl p-4 flex flex-col justify-between gap-4 text-left hover:shadow-[0_8px_0_#000] hover:translate-y-[-4px] active:translate-y-0 active:shadow-none transition-all duration-200 group relative overflow-hidden shadow-[0_4px_0_#000]"
                        >
                          {/* Playful layout inside card - entirely BLACK letters */}
                          <div className="flex items-start gap-3.5">
                            <div className="p-3 bg-rose-100 rounded-2xl text-rose-600 shrink-0 border-2 border-black group-hover:bg-rose-200 transition-colors">
                              <Globe className="w-5 h-5 stroke-[2.5]" />
                            </div>
                            
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-1.5 mb-1 flex-wrap">
                                <span className="font-black text-sm text-black leading-snug tracking-tight truncate max-w-[170px] sm:max-w-none">
                                  {link.name}
                                </span>
                                <span className="bg-amber-300 text-black border-2 border-black font-black px-1.5 py-0.2 rounded text-[7px] tracking-wider uppercase">
                                  {link.category}
                                </span>
                              </div>
                              
                              <p className="text-[10px] text-zinc-600 font-extrabold truncate select-all underline underline-offset-1">
                                {link.url}
                              </p>
                              
                              <div className="flex items-center gap-3 mt-1.5">
                                <span className="text-[9px] text-black font-black flex items-center gap-1">
                                  <span className="w-2 h-2 bg-emerald-500 rounded-full inline-block border border-black animate-ping" />
                                  <span>STATUS: READY</span>
                                </span>
                                <span className="text-[9px] text-zinc-500 font-black">
                                  SPEED: {link.ping}ms
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Massive Gaming Enter Option - Click "HERE" Button */}
                          <div className="flex items-center gap-2 mt-1">
                            {/* Copy button alongside */}
                            <motion.button
                              onClick={() => handleCopy(link.url, idx)}
                              whileHover={{ scale: 1.1, rotate: 2 }}
                              whileTap={{ scale: 0.9 }}
                              className="p-3 bg-zinc-100 border-2 border-black hover:bg-zinc-200 rounded-2xl text-black transition-all cursor-pointer shadow-[0_2px_0_#000] flex items-center justify-center"
                              title="Copy url shortcut"
                            >
                              {copiedIndex === idx ? (
                                <Check className="w-4 h-4 text-emerald-600 stroke-[3px]" />
                              ) : (
                                <Copy className="w-4 h-4 stroke-[2.5]" />
                              )}
                            </motion.button>

                            {/* Big Button that says HERE to opening the website */}
                            <motion.a 
                              href={link.url} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              whileHover={{ scale: 1.04, y: -2 }}
                              whileTap={{ scale: 0.97 }}
                              className="flex-1 text-center font-black text-sm uppercase bg-emerald-400 hover:bg-emerald-500 text-black py-2.5 px-4 rounded-2xl border-2 border-black inline-flex items-center justify-center gap-2 cursor-pointer shadow-[0_4px_0_#000] transition-all tracking-wider text-center"
                            >
                              <span>HERE</span>
                              <ExternalLink className="w-4 h-4 text-black stroke-[2.5]" />
                            </motion.a>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

