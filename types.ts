export type Platform = 'github' | 'linkedin';

export interface GitHubUser {
  login: string;
  avatar_url: string;
  name: string;
  bio: string;
  public_repos: number;
  followers: number;
  following: number;
  created_at: string;
  html_url: string;
}

export interface Repo {
  name: string;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  description: string;
  updated_at: string;
}

export interface GitHubStats {
  user: GitHubUser;
  topLanguages: { name: string; value: number }[];
  totalStars: number;
  totalForks: number;
  commitCountEstimate: number; // Rough estimate from public events
  activeHour: string; // "Morning", "Night", etc.
  topRepo: Repo | null;
}

export interface LinkedInStats {
  user: {
    name: string;
    username: string;
    avatar_url: string;
    headline: string;
  };
  topSkills: { name: string; value: number }[]; // Replaces languages
  totalConnections: number; // Replaces stars
  postsViewed: number; // Replaces forks
  coffeeChats: number; // Replaces commits
  activeHour: string;
}

export interface GeminiInsights {
  personalityTitle: string; // e.g., "The Night Owl Architect" or "The 10x Thought Leader"
  wittyBio: string; // A funny summary
  powerLevel: number; // 1-100
  codingVibe: string; // e.g. "Chaotic Good" or "Aggressively Helpful"
  themeSong: string; // Made up song title
  funFact: string;
}

export interface WrappedData {
  platform: Platform;
  stats: GitHubStats | LinkedInStats;
  insights: GeminiInsights;
}

export enum AppState {
  IDLE,
  LOADING,
  PLAYING,
  SUMMARY,
  ERROR
}