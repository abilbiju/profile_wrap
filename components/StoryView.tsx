import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { WrappedData, GitHubStats, LinkedInStats } from '../types';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { X } from 'lucide-react';

interface StoryViewProps {
  data: WrappedData;
  onComplete: () => void;
  onClose: () => void;
}

const GITHUB_COLORS = ['#10B981', '#3B82F6', '#8B5CF6', '#EC4899', '#F59E0B'];
const LINKEDIN_COLORS = ['#0A66C2', '#004182', '#0077B5', '#86BFEE', '#FFFFFF'];

const SlideRenderer = ({ type, data }: { type: string; data: WrappedData }) => {
  const { platform, insights } = data;
  const isLinkedIn = platform === 'linkedin';
  const stats = data.stats;
  
  // Helper to cast stats safely
  const ghStats = !isLinkedIn ? (stats as GitHubStats) : null;
  const liStats = isLinkedIn ? (stats as LinkedInStats) : null;

  const COLORS = isLinkedIn ? LINKEDIN_COLORS : GITHUB_COLORS;
  const accentColor = isLinkedIn ? 'text-blue-400' : 'text-green-400';
  const borderColor = isLinkedIn ? 'border-blue-500' : 'border-green-500';

  switch (type) {
    case 'intro':
      return (
        <div className="flex flex-col items-center justify-center h-full text-center space-y-6 animate-slide-up px-6">
          <img 
            src={isLinkedIn ? liStats!.user.avatar_url : ghStats!.user.avatar_url} 
            alt="avatar" 
            className={`w-32 h-32 rounded-full border-4 ${borderColor} shadow-lg`}
          />
          <h1 className={`text-5xl font-bold bg-clip-text text-transparent ${isLinkedIn ? 'bg-gradient-to-r from-blue-400 to-white' : 'bg-gradient-to-r from-green-400 to-blue-500'}`}>
            {isLinkedIn ? 'LinkedIn Wrapped' : 'GitHub Wrapped'}
          </h1>
          <p className="text-2xl text-zinc-300">
            Ready to {isLinkedIn ? 'circle back to' : 'unwrap'} your year, <br/>
            <span className="text-white font-bold">@{isLinkedIn ? liStats!.user.username : ghStats!.user.login}</span>?
          </p>
        </div>
      );
    
    case 'languages': // Or Skills for LinkedIn
      const chartData = isLinkedIn ? liStats!.topSkills : ghStats!.topLanguages;
      const title = isLinkedIn ? "Top Buzzwords" : "Your Syntax Symphony";
      const unit = isLinkedIn ? "Endorsements" : "Repos";

      return (
        <div className="flex flex-col items-center justify-center h-full text-center space-y-8 animate-slide-up px-6 w-full">
          <h2 className={`text-3xl font-bold ${isLinkedIn ? 'text-blue-300' : 'text-pink-500'}`}>{title}</h2>
          <div className="w-full h-64 max-w-sm relative">
             <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                  isAnimationActive={true} 
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', borderRadius: '8px' }}
                  itemStyle={{ color: '#fff' }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <span className="text-3xl font-bold">{chartData.length}</span>
            </div>
          </div>
          <div className="space-y-2 w-full max-w-xs">
            {chartData.map((item, idx) => (
              <div key={item.name} className="flex justify-between items-center text-lg">
                <span className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full" style={{ background: COLORS[idx % COLORS.length]}}></span>
                  {item.name}
                </span>
                <span className="font-bold">{item.value} {unit}</span>
              </div>
            ))}
          </div>
        </div>
      );

    case 'activity':
       if (isLinkedIn) {
          return (
            <div className="flex flex-col items-center justify-center h-full text-center space-y-8 animate-slide-up px-6">
              <h2 className="text-3xl font-bold text-white">The Network Effect</h2>
              <div className="grid grid-cols-2 gap-4 w-full max-w-sm">
                <div className="bg-blue-900/40 p-6 rounded-2xl border border-blue-800 flex flex-col items-center">
                  <span className="text-4xl mb-2">🤝</span>
                  <span className="text-2xl font-bold">{liStats!.totalConnections}+</span>
                  <span className="text-xs text-zinc-300 uppercase tracking-wider">Connections</span>
                </div>
                 <div className="bg-blue-900/40 p-6 rounded-2xl border border-blue-800 flex flex-col items-center">
                  <span className="text-4xl mb-2">👁️</span>
                  <span className="text-2xl font-bold">{liStats!.postsViewed}</span>
                  <span className="text-xs text-zinc-300 uppercase tracking-wider">Post Views</span>
                </div>
                <div className="col-span-2 bg-gradient-to-br from-blue-900 to-indigo-900 p-6 rounded-2xl border border-blue-700/50">
                  <h3 className="text-xl font-bold mb-1">Peak Productivity</h3>
                  <p className="text-2xl">{liStats!.activeHour}</p>
                </div>
              </div>
            </div>
          );
       }

       // GitHub Activity
       return (
        <div className="flex flex-col items-center justify-center h-full text-center space-y-8 animate-slide-up px-6">
          <h2 className="text-3xl font-bold text-yellow-400">The Vibe Check</h2>
          <div className="grid grid-cols-2 gap-4 w-full max-w-sm">
            <div className="bg-zinc-900/80 p-6 rounded-2xl border border-zinc-800 flex flex-col items-center">
              <span className="text-4xl mb-2">⭐</span>
              <span className="text-2xl font-bold">{ghStats!.totalStars}</span>
              <span className="text-xs text-zinc-400 uppercase tracking-wider">Stars Earned</span>
            </div>
             <div className="bg-zinc-900/80 p-6 rounded-2xl border border-zinc-800 flex flex-col items-center">
              <span className="text-4xl mb-2">🍴</span>
              <span className="text-2xl font-bold">{ghStats!.totalForks}</span>
              <span className="text-xs text-zinc-400 uppercase tracking-wider">Forks</span>
            </div>
            <div className="col-span-2 bg-gradient-to-br from-indigo-900 to-purple-900 p-6 rounded-2xl border border-indigo-700/50">
              <h3 className="text-xl font-bold mb-1">Your Golden Hour</h3>
              <p className="text-4xl">{ghStats!.activeHour}</p>
            </div>
          </div>
        </div>
       );

    case 'personality':
      return (
         <div className="flex flex-col items-center justify-center h-full text-center space-y-6 animate-slide-up px-6">
          <p className="text-sm font-bold tracking-[0.2em] text-zinc-400 uppercase">{isLinkedIn ? 'Corporate Archetype' : 'Coding Persona'}</p>
          <h1 className={`text-5xl font-black text-transparent bg-clip-text leading-tight ${isLinkedIn ? 'bg-gradient-to-r from-blue-200 via-blue-400 to-white' : 'bg-gradient-to-r from-red-500 via-orange-500 to-yellow-500'}`}>
            {insights.personalityTitle}
          </h1>
          <div className="bg-zinc-900/90 backdrop-blur-sm p-6 rounded-xl border border-zinc-800 max-w-sm">
            <p className="text-lg italic text-zinc-300">"{insights.wittyBio}"</p>
          </div>
           <div className="flex gap-2 flex-wrap justify-center">
             <span className="px-4 py-2 rounded-full bg-zinc-800 text-sm border border-zinc-700">{insights.codingVibe}</span>
             <span className="px-4 py-2 rounded-full bg-zinc-800 text-sm border border-zinc-700">{isLinkedIn ? 'Synergy' : 'Power'} Lvl: {insights.powerLevel}</span>
           </div>
           <div className="mt-4">
             <p className="text-xs text-zinc-500 uppercase">Theme Song</p>
             <p className={`text-xl font-bold ${accentColor}`}>🎵 {insights.themeSong}</p>
           </div>
        </div>
      );

    case 'outro':
      const avatar = isLinkedIn ? liStats!.user.avatar_url : ghStats!.user.avatar_url;
      const username = isLinkedIn ? liStats!.user.username : ghStats!.user.login;
      const sub = isLinkedIn ? "LinkedInWrap" : "GitWrap";
      const topMetricLabel = isLinkedIn ? "Top Skill" : "Top Lang";
      const topMetricValue = isLinkedIn ? liStats!.topSkills[0]?.name : ghStats!.topLanguages[0]?.name;
      const secMetricLabel = isLinkedIn ? "Connections" : "Stars";
      const secMetricValue = isLinkedIn ? liStats!.totalConnections : ghStats!.totalStars;

      return (
         <div className="flex flex-col items-center justify-center h-full text-center space-y-8 animate-slide-up px-6">
          <h2 className="text-3xl font-bold">That's a Wrap!</h2>
           <div className={`bg-gradient-to-br ${isLinkedIn ? 'from-blue-900 to-zinc-900' : 'from-zinc-800 to-zinc-900'} p-8 rounded-3xl border border-zinc-700 shadow-2xl max-w-xs transform rotate-2 hover:rotate-0 transition-transform duration-300`}>
             <div className="flex items-center gap-4 mb-6">
               <img src={avatar} className="w-12 h-12 rounded-full border-2 border-white" alt="avatar"/>
               <div className="text-left">
                 <p className="font-bold text-sm">{username}</p>
                 <p className="text-xs text-zinc-400">{sub}</p>
               </div>
             </div>
             <p className="text-3xl font-bold text-left mb-4 leading-none">{insights.personalityTitle}</p>
             <div className="flex justify-between items-end border-t border-zinc-700 pt-4">
                <div className="text-left">
                  <p className="text-xs text-zinc-400">{topMetricLabel}</p>
                  <p className="font-bold">{topMetricValue || 'N/A'}</p>
                </div>
                 <div className="text-right">
                  <p className="text-xs text-zinc-400">{secMetricLabel}</p>
                  <p className="font-bold">{secMetricValue}</p>
                </div>
             </div>
           </div>
           
           <p className="text-zinc-400 text-sm">See you next {isLinkedIn ? 'Q4' : 'commit'}.</p>
        </div>
      );
    default:
      return null;
  }
};

export default function StoryView({ data, onComplete, onClose }: StoryViewProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const DURATION = 5000; 
  
  const slides = useMemo(() => [
    'intro',
    'languages',
    'activity',
    'personality',
    'outro'
  ], []);

  const nextSlide = useCallback(() => {
    if (currentIndex < slides.length - 1) {
      setCurrentIndex(c => c + 1);
      setProgress(0);
    } else {
      onComplete();
    }
  }, [currentIndex, slides.length, onComplete]);

  const prevSlide = () => {
    if (currentIndex > 0) {
      setCurrentIndex(c => c - 1);
      setProgress(0);
    }
  };

  useEffect(() => {
    if (paused) return;

    const interval = 50; 
    const step = (interval / DURATION) * 100;

    const timer = setInterval(() => {
      setProgress(old => {
        if (old >= 100) {
          nextSlide();
          return 0;
        }
        return old + step;
      });
    }, interval);

    return () => clearInterval(timer);
  }, [currentIndex, nextSlide, paused]);

  const handleTap = (e: React.MouseEvent) => {
    const width = window.innerWidth;
    const x = e.clientX;
    if (x < width * 0.3) {
      prevSlide();
    } else {
      nextSlide();
    }
  };

  const isLinkedIn = data.platform === 'linkedin';

  return (
    <div className="fixed inset-0 z-50 bg-black flex items-center justify-center">
      <div 
        className="relative w-full h-full md:max-w-md md:max-h-[850px] md:h-[90vh] bg-zinc-950 md:rounded-3xl overflow-hidden shadow-2xl flex flex-col"
        onMouseDown={() => setPaused(true)}
        onMouseUp={() => setPaused(false)}
        onTouchStart={() => setPaused(true)}
        onTouchEnd={() => setPaused(false)}
      >
        <div className="absolute top-0 left-0 right-0 z-20 flex gap-1 p-2">
          {slides.map((_, idx) => (
            <div key={idx} className="h-1 flex-1 bg-zinc-800 rounded-full overflow-hidden">
               <div 
                 className={`h-full transition-all duration-100 linear ${idx === currentIndex ? '' : 'w-0'} ${isLinkedIn ? 'bg-blue-400' : 'bg-white'}`}
                 style={{ 
                   width: idx < currentIndex ? '100%' : idx === currentIndex ? `${progress}%` : '0%' 
                 }}
               />
            </div>
          ))}
        </div>

        <button 
          onClick={onClose}
          className="absolute top-4 right-4 z-30 p-2 text-zinc-400 hover:text-white"
        >
          <X size={24} />
        </button>

        <div 
          className="flex-1 w-full h-full relative"
          onClick={handleTap}
        >
          {/* Dynamic Background */}
          <div className="absolute inset-0 z-0 opacity-30 pointer-events-none">
             {isLinkedIn ? (
                 <>
                   <div className={`absolute top-0 right-0 w-80 h-80 bg-blue-600 rounded-full blur-[90px] transition-all duration-1000 ${currentIndex % 2 === 0 ? 'translate-y-[-20%]' : 'translate-y-[10%]'}`}></div>
                   <div className={`absolute bottom-0 left-0 w-64 h-64 bg-cyan-500 rounded-full blur-[90px] transition-all duration-1000`}></div>
                 </>
             ) : (
                 <>
                   <div className={`absolute top-0 left-0 w-64 h-64 bg-green-500 rounded-full blur-[80px] transition-all duration-1000 ${currentIndex % 2 === 0 ? 'translate-x-[-50%] translate-y-[-50%]' : 'translate-x-[50%] translate-y-[20%]'}`}></div>
                   <div className={`absolute bottom-0 right-0 w-64 h-64 bg-blue-600 rounded-full blur-[80px] transition-all duration-1000 ${currentIndex % 2 === 0 ? 'translate-x-[50%] translate-y-[50%]' : 'translate-x-[-20%] translate-y-[-20%]'}`}></div>
                 </>
             )}
          </div>

          <div className="relative z-10 w-full h-full pt-12 pb-8">
            <SlideRenderer type={slides[currentIndex]} data={data} />
          </div>
        </div>
      </div>
    </div>
  );
}