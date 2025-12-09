import React from 'react';
import { WrappedData, GitHubStats, LinkedInStats } from '../types';
import { Share2, RefreshCw } from 'lucide-react';

interface SummaryProps {
  data: WrappedData;
  onRestart: () => void;
  onReplay: () => void;
}

export default function Summary({ data, onRestart, onReplay }: SummaryProps) {
  const { platform, insights } = data;
  const isLinkedIn = platform === 'linkedin';
  const stats = data.stats;
  const ghStats = !isLinkedIn ? (stats as GitHubStats) : null;
  const liStats = isLinkedIn ? (stats as LinkedInStats) : null;

  return (
    <div className="min-h-screen bg-zinc-950 text-white flex flex-col items-center p-6 animate-fade-in">
      <div className="w-full max-w-lg space-y-8">
        {/* Header */}
        <div className="text-center space-y-2 pt-8">
          <h1 className="text-4xl font-bold font-display">{isLinkedIn ? 'LinkedInWrap' : 'GitWrap'}</h1>
          <p className="text-zinc-400">Summary for @{isLinkedIn ? liStats!.user.username : ghStats!.user.login}</p>
        </div>

        {/* Main Card */}
        <div className={`bg-gradient-to-b ${isLinkedIn ? 'from-blue-900 to-zinc-900' : 'from-zinc-800 to-zinc-900'} border border-zinc-700 rounded-3xl p-8 shadow-2xl relative overflow-hidden group`}>
            {/* Glossy overlay effect */}
            <div className="absolute inset-0 bg-gradient-to-tr from-white/5 to-transparent pointer-events-none"></div>
            
            <div className="relative z-10">
                <div className="flex items-center gap-4 mb-6">
                    <img src={isLinkedIn ? liStats!.user.avatar_url : ghStats!.user.avatar_url} className="w-16 h-16 rounded-full border-4 border-zinc-800" alt="avatar"/>
                    <div>
                        <h2 className="text-2xl font-bold leading-tight">{insights.personalityTitle}</h2>
                        <div className="flex items-center gap-2 mt-1">
                            <span className={`text-sm px-2 py-0.5 rounded-full ${isLinkedIn ? 'bg-white/20 text-white' : 'bg-blue-500/20 text-blue-300'}`}>{insights.codingVibe}</span>
                            <span className="text-sm text-zinc-400">Lvl {insights.powerLevel}</span>
                        </div>
                    </div>
                </div>

                <div className="space-y-4">
                    <div className="flex justify-between items-center border-b border-zinc-700/50 pb-2">
                        <span className="text-zinc-400">{isLinkedIn ? 'Top Skill' : 'Top Language'}</span>
                        <span className="font-bold text-lg">
                          {isLinkedIn ? (liStats!.topSkills[0]?.name || 'Synergy') : (ghStats!.topLanguages[0]?.name || 'None')}
                        </span>
                    </div>
                     <div className="flex justify-between items-center border-b border-zinc-700/50 pb-2">
                        <span className="text-zinc-400">{isLinkedIn ? 'Connections' : 'Total Stars'}</span>
                        <span className="font-bold text-lg">
                          {isLinkedIn ? liStats!.totalConnections : ghStats!.totalStars}
                        </span>
                    </div>
                    <div className="flex justify-between items-center border-b border-zinc-700/50 pb-2">
                        <span className="text-zinc-400">Peak Productivity</span>
                        <span className="font-bold text-lg">{isLinkedIn ? liStats!.activeHour : ghStats!.activeHour}</span>
                    </div>
                </div>
                
                <div className="mt-6 pt-4 border-t border-zinc-700">
                    <p className="text-sm italic text-zinc-400">"{insights.funFact}"</p>
                </div>

                <div className="mt-8 flex justify-between items-end">
                     <div className="flex gap-2">
                        <div className="w-3 h-3 rounded-full bg-red-500"></div>
                        <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                        <div className="w-3 h-3 rounded-full bg-green-500"></div>
                     </div>
                     <p className="font-mono text-xs text-zinc-600">git-wrap-ai.web.app</p>
                </div>
            </div>
        </div>

        {/* Actions */}
        <div className="grid grid-cols-2 gap-4">
             <button 
                onClick={onReplay}
                className="flex items-center justify-center gap-2 bg-zinc-800 hover:bg-zinc-700 text-white py-4 rounded-xl font-bold transition-all"
            >
                <RefreshCw size={20} />
                Replay
            </button>
            <button 
                onClick={() => {
                   if (navigator.share) {
                       navigator.share({
                           title: 'My Wrap',
                           text: `I'm a ${insights.personalityTitle}! Check out my Wrap.`,
                           url: window.location.href
                       }).catch(console.error);
                   } else {
                       alert("Screenshot this to share!");
                   }
                }}
                className={`flex items-center justify-center gap-2 text-white py-4 rounded-xl font-bold transition-all ${isLinkedIn ? 'bg-blue-600 hover:bg-blue-500' : 'bg-green-600 hover:bg-green-500'}`}
            >
                <Share2 size={20} />
                Share
            </button>
        </div>
        
        <button 
            onClick={onRestart}
            className="w-full text-zinc-500 hover:text-white py-4 text-sm transition-colors"
        >
            Wrap another profile
        </button>

      </div>
    </div>
  );
}