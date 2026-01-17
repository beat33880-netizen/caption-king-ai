
import React, { useState, useEffect } from 'react';
import { AppState, Mood, Language, Platform, GenerationResult } from './types';
import { generateContent } from './services/geminiService';
import { Button } from './components/Button';
import { ResultCard } from './components/ResultCard';

const MOODS: Mood[] = ['Funny', 'Romantic', 'Sad', 'Motivational', 'Professional', 'Sarcastic', 'Hype', 'Aesthetic'];
const LANGUAGES: Language[] = ['English', 'Hinglish', 'Hindi', 'Spanish', 'French'];
const PLATFORMS: Platform[] = ['Instagram', 'TikTok', 'YouTube Shorts', 'LinkedIn', 'X/Twitter'];

const App: React.FC = () => {
  const [state, setState] = useState<AppState>({
    description: '',
    mood: 'Hype',
    language: 'English',
    platform: 'Instagram',
    isLoading: false,
    error: null,
    history: [],
    lastResult: null
  });

  useEffect(() => {
    const saved = localStorage.getItem('captionking_history');
    if (saved) {
      try {
        setState(prev => ({ ...prev, history: JSON.parse(saved) }));
      } catch (e) {
        console.error("Failed to parse history");
      }
    }
  }, []);

  const handleGenerate = async () => {
    if (!state.description.trim()) {
      setState(prev => ({ ...prev, error: "Tell us about your post first!" }));
      return;
    }

    setState(prev => ({ ...prev, isLoading: true, error: null }));

    try {
      const { captions, hashtags } = await generateContent(
        state.description,
        state.mood,
        state.language,
        state.platform
      );

      const newResult: GenerationResult = {
        id: Math.random().toString(36).substr(2, 9),
        timestamp: Date.now(),
        description: state.description,
        mood: state.mood,
        language: state.language,
        platform: state.platform,
        captions,
        hashtags
      };

      const updatedHistory = [newResult, ...state.history].slice(0, 10);
      localStorage.setItem('captionking_history', JSON.stringify(updatedHistory));

      setState(prev => ({
        ...prev,
        isLoading: false,
        lastResult: newResult,
        history: updatedHistory
      }));
    } catch (err: any) {
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: "Generation failed. Please try again in a moment."
      }));
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen text-zinc-300 pb-20 px-4 pt-8 md:pt-12">
      <div className="max-w-6xl mx-auto">
        {/* Navigation / Brand */}
        <nav className="flex items-center justify-center mb-12">
          <div className="flex flex-col items-center gap-3">
            <img 
              src="https://i.ibb.co/2kFJ6P2/logo.png" 
              alt="CaptionKing Logo" 
              className="w-16 h-16 object-contain drop-shadow-[0_0_15px_rgba(255,87,34,0.3)]"
            />
            <div className="text-center">
              <h1 className="text-3xl md:text-5xl font-brand font-extrabold tracking-tighter text-white">
                Caption<span className="text-[#ff5722]">King</span> AI
              </h1>
              <p className="text-zinc-500 text-sm mt-1 font-medium tracking-wide">VIRAL CONTENT GENERAOR</p>
            </div>
          </div>
        </nav>

        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* Input Section */}
          <section className="lg:col-span-5 glass-card rounded-2xl p-6 md:p-8 space-y-6 shadow-2xl orange-glow">
            <div className="space-y-2">
              <label className="text-[11px] font-bold uppercase tracking-widest text-zinc-500 flex justify-between">
                What's your content about?
                <span className={state.description.length > 200 ? 'text-orange-500' : ''}>{state.description.length}/500</span>
              </label>
              <textarea
                value={state.description}
                onChange={(e) => setState(prev => ({ ...prev, description: e.target.value.slice(0, 500) }))}
                placeholder="E.g. A sunset timelapse over the ocean with calm music..."
                className="w-full bg-black/40 border border-zinc-800 rounded-xl p-4 text-zinc-100 placeholder:text-zinc-700 focus:outline-none focus:ring-1 focus:ring-[#ff5722]/50 min-h-[160px] resize-none transition-all text-sm leading-relaxed"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-600">Platform</label>
                <select
                  value={state.platform}
                  onChange={(e) => setState(prev => ({ ...prev, platform: e.target.value as Platform }))}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-xs font-semibold focus:outline-none focus:border-orange-500/50 appearance-none text-zinc-300"
                >
                  {PLATFORMS.map(p => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-600">Vibe</label>
                <select
                  value={state.mood}
                  onChange={(e) => setState(prev => ({ ...prev, mood: e.target.value as Mood }))}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-xs font-semibold focus:outline-none focus:border-orange-500/50 appearance-none text-zinc-300"
                >
                  {MOODS.map(m => <option key={m} value={m}>{m}</option>)}
                </select>
              </div>
              <div className="space-y-1.5 col-span-2">
                <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-600">Output Language</label>
                <select
                  value={state.language}
                  onChange={(e) => setState(prev => ({ ...prev, language: e.target.value as Language }))}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-xs font-semibold focus:outline-none focus:border-orange-500/50 appearance-none text-zinc-300"
                >
                  {LANGUAGES.map(l => <option key={l} value={l}>{l}</option>)}
                </select>
              </div>
            </div>

            <Button 
              onClick={handleGenerate} 
              isLoading={state.isLoading} 
              fullWidth
              className="py-4 text-sm uppercase tracking-widest shadow-xl"
            >
              👑 Create Viral Content
            </Button>

            {state.error && (
              <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 text-[11px] font-bold uppercase tracking-tight rounded-lg flex items-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                {state.error}
              </div>
            )}
          </section>

          {/* Results Section */}
          <section className="lg:col-span-7 min-h-[500px]">
            {state.isLoading ? (
              <div className="h-full flex flex-col items-center justify-center space-y-6 glass-card rounded-2xl p-12">
                <div className="relative">
                  <div className="w-16 h-16 border-2 border-orange-500/20 rounded-full"></div>
                  <div className="absolute inset-0 border-2 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
                  <div className="absolute inset-0 flex items-center justify-center text-orange-500">
                    <svg className="w-6 h-6 animate-pulse" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 14.5v-9l6 4.5-6 4.5z" />
                    </svg>
                  </div>
                </div>
                <div className="text-center space-y-2">
                  <h3 className="text-lg font-bold text-white uppercase tracking-tighter">Analyzing Trends</h3>
                  <p className="text-zinc-500 text-xs font-medium max-w-xs">Our AI is fetching trending keywords and high-conversion hooks for your niche...</p>
                </div>
              </div>
            ) : state.lastResult ? (
              <ResultCard result={state.lastResult} />
            ) : (
              <div className="h-full flex flex-col items-center justify-center space-y-6 glass-card rounded-2xl p-12 border-dashed border-zinc-800">
                <div className="w-20 h-20 bg-zinc-900 rounded-full flex items-center justify-center border border-zinc-800 shadow-inner">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-zinc-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <div className="text-center">
                  <h3 className="text-zinc-400 font-bold uppercase tracking-widest text-sm mb-1">Results Feed</h3>
                  <p className="text-zinc-600 text-xs font-medium max-w-[240px]">Start by describing your post on the left to generate viral captions.</p>
                </div>
              </div>
            )}

            {/* History mini-list under results if it exists and no current results shown */}
            {!state.lastResult && !state.isLoading && state.history.length > 0 && (
              <div className="mt-8 space-y-3">
                <h4 className="text-[10px] font-bold text-zinc-600 uppercase tracking-[0.2em] px-4">Recent Royalty</h4>
                <div className="grid grid-cols-1 gap-2">
                  {state.history.slice(0, 3).map(item => (
                    <button 
                      key={item.id}
                      onClick={() => setState(prev => ({ ...prev, lastResult: item }))}
                      className="flex items-center gap-3 p-3 rounded-xl hover:bg-zinc-800/50 border border-transparent hover:border-zinc-800 transition-all text-left group"
                    >
                      <div className="w-8 h-8 rounded bg-zinc-900 flex items-center justify-center text-zinc-600 group-hover:text-orange-500 transition-colors">
                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 14.5v-9l6 4.5-6 4.5z" /></svg>
                      </div>
                      <div className="overflow-hidden">
                        <p className="text-xs font-bold text-zinc-300 truncate">{item.description}</p>
                        <p className="text-[9px] text-zinc-600 font-bold uppercase tracking-wider">{item.platform} • {item.mood}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </section>
        </div>

        <footer className="mt-24 text-center">
          <p className="text-zinc-700 text-[10px] font-bold uppercase tracking-[0.3em]">
            © {new Date().getFullYear()} CAPTIONKING AI • POWERED BY GEMINI 3 FLASH
          </p>
        </footer>
      </div>
    </div>
  );
};

export default App;
