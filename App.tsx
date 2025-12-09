import React, { useState } from 'react';
import { AppState, WrappedData, Platform } from './types';
import { fetchGitHubData } from './services/github';
import { fetchLinkedInData } from './services/linkedin';
import { generateGeminiInsights } from './services/gemini';
import StoryView from './components/StoryView';
import Summary from './components/Summary';
import { Github, Search, Loader2, AlertCircle, Linkedin } from 'lucide-react';

interface LandingProps {
  inputValue: string;
  setInputValue: (val: string) => void;
  onSearch: (e: React.FormEvent) => void;
  isLoading: boolean;
}

const Landing = ({ inputValue, setInputValue, onSearch, isLoading }: LandingProps) => (
  <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center animate-fade-in relative overflow-hidden">
    {/* Background gradients */}
    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-2xl h-[500px] bg-green-500/20 blur-[120px] rounded-full pointer-events-none" />
    <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full max-w-2xl h-[500px] bg-blue-500/10 blur-[120px] rounded-full pointer-events-none" />

    <div className="relative z-10 max-w-md w-full space-y-8">
      <div className="flex justify-center mb-6 gap-4">
        <div className="p-4 bg-zinc-900 rounded-2xl border border-zinc-800 shadow-xl">
          <Github size={48} className="text-white" />
        </div>
        <div className="p-4 bg-blue-900/30 rounded-2xl border border-blue-800 shadow-xl">
          <Linkedin size={48} className="text-blue-400" />
        </div>
      </div>
      
      <div className="space-y-2">
        <h1 className="text-5xl font-bold tracking-tight">
          Profile<span className="text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-blue-500">Wrap</span>
        </h1>
        <p className="text-zinc-400 text-lg">
          Your year, wrapped. <br/>
          GitHub stats or LinkedIn vibes.
        </p>
      </div>

      <form onSubmit={onSearch} className="w-full space-y-4">
        <div className="relative group">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-zinc-500 group-focus-within:text-green-400 transition-colors" />
          </div>
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            className="block w-full pl-11 pr-4 py-4 bg-zinc-900/50 border border-zinc-700 rounded-xl text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all"
            placeholder="GitHub username OR LinkedIn URL..."
            autoFocus
          />
        </div>
        <button
          type="submit"
          disabled={!inputValue.trim() || isLoading}
          className="w-full py-4 bg-white text-black font-bold rounded-xl hover:bg-zinc-200 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
        >
          {isLoading ? (
            <>
              <Loader2 className="animate-spin" /> Analyzing...
            </>
          ) : (
            "Unwrap Profile"
          )}
        </button>
      </form>
      
      <p className="text-xs text-zinc-600">
        Powered by Gemini 2.5 • LinkedIn stats are simulated for fun
      </p>
    </div>
  </div>
);

const Loading = () => (
  <div className="min-h-screen flex flex-col items-center justify-center bg-zinc-950 text-white p-6 text-center">
    <div className="relative mb-8">
       <div className="w-16 h-16 border-4 border-zinc-800 border-t-green-500 rounded-full animate-spin"></div>
       <div className="absolute inset-0 flex items-center justify-center">
         <Loader2 size={24} className="text-zinc-700" />
       </div>
    </div>
    <h2 className="text-2xl font-bold animate-pulse mb-2">Analyzing Profile...</h2>
    <p className="text-zinc-400">Judging your buzzwords and commits...</p>
  </div>
);

interface ErrorViewProps {
  message: string;
  onRetry: () => void;
}

const ErrorView = ({ message, onRetry }: ErrorViewProps) => (
  <div className="min-h-screen flex flex-col items-center justify-center bg-zinc-950 text-white p-6 text-center">
    <div className="p-4 bg-red-500/10 text-red-500 rounded-full mb-6">
      <AlertCircle size={48} />
    </div>
    <h2 className="text-2xl font-bold mb-2">Something went wrong</h2>
    <p className="text-zinc-400 max-w-xs mb-8">{message}</p>
    <button 
      onClick={onRetry}
      className="px-8 py-3 bg-zinc-800 hover:bg-zinc-700 rounded-xl font-bold transition-all"
    >
      Try Again
    </button>
  </div>
);

export default function App() {
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [inputValue, setInputValue] = useState('');
  const [data, setData] = useState<WrappedData | null>(null);
  const [error, setError] = useState('');

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    setAppState(AppState.LOADING);
    setError('');

    try {
      // Basic detection
      const isLinkedIn = inputValue.includes('linkedin.com') || inputValue.includes('/in/');
      const platform: Platform = isLinkedIn ? 'linkedin' : 'github';
      
      let stats;
      
      if (platform === 'github') {
        // Clean username just in case user pasted full url
        const username = inputValue.replace('https://github.com/', '').replace('/', '');
        stats = await fetchGitHubData(username);
      } else {
        stats = await fetchLinkedInData(inputValue);
      }
      
      const insights = await generateGeminiInsights(stats, platform);

      setData({ 
        platform, 
        stats: stats as any, // TS happy
        insights 
      });
      setAppState(AppState.PLAYING);

    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to generate your wrapped.");
      setAppState(AppState.ERROR);
    }
  };

  const handleRestart = () => {
    setAppState(AppState.IDLE);
    setInputValue('');
    setData(null);
  };

  const handleReplay = () => {
    setAppState(AppState.PLAYING);
  };

  return (
    <div className="bg-zinc-950 min-h-screen text-white font-sans selection:bg-green-500/30">
      {appState === AppState.IDLE && (
        <Landing 
          inputValue={inputValue} 
          setInputValue={setInputValue} 
          onSearch={handleSearch} 
          isLoading={false}
        />
      )}

      {appState === AppState.LOADING && <Loading />}

      {appState === AppState.ERROR && (
        <ErrorView message={error} onRetry={() => setAppState(AppState.IDLE)} />
      )}

      {appState === AppState.PLAYING && data && (
        <StoryView 
          data={data} 
          onComplete={() => setAppState(AppState.SUMMARY)}
          onClose={() => setAppState(AppState.SUMMARY)}
        />
      )}

      {appState === AppState.SUMMARY && data && (
        <Summary 
          data={data} 
          onRestart={handleRestart}
          onReplay={handleReplay}
        />
      )}
    </div>
  );
}