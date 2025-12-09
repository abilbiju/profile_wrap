import { GitHubStats, GitHubUser, Repo } from '../types';

const BASE_URL = 'https://api.github.com';

export async function fetchGitHubData(username: string): Promise<GitHubStats> {
  const headers = {
    'Accept': 'application/vnd.github.v3+json',
  };

  // 1. Fetch User Profile
  const userRes = await fetch(`${BASE_URL}/users/${username}`, { headers });
  if (!userRes.ok) {
    if (userRes.status === 404) throw new Error('User not found');
    throw new Error('Failed to fetch user data');
  }
  const user: GitHubUser = await userRes.json();

  // 2. Fetch Repos (up to 100 recent ones for stats)
  const reposRes = await fetch(`${BASE_URL}/users/${username}/repos?sort=updated&per_page=100`, { headers });
  const repos: Repo[] = reposRes.ok ? await reposRes.json() : [];

  // 3. Fetch Recent Events (for activity patterns)
  const eventsRes = await fetch(`${BASE_URL}/users/${username}/events?per_page=100`, { headers });
  const events: any[] = eventsRes.ok ? await eventsRes.json() : [];

  // --- Aggregation ---

  // Languages
  const languageMap = new Map<string, number>();
  let totalStars = 0;
  let totalForks = 0;
  let topRepo: Repo | null = null;

  repos.forEach(repo => {
    if (repo.language) {
      languageMap.set(repo.language, (languageMap.get(repo.language) || 0) + 1);
    }
    totalStars += repo.stargazers_count;
    totalForks += repo.forks_count;

    if (!topRepo || repo.stargazers_count > topRepo.stargazers_count) {
      topRepo = repo;
    }
  });

  const topLanguages = Array.from(languageMap.entries())
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 5);

  // Activity Analysis (Rough)
  let morningCommits = 0;
  let nightCommits = 0;
  let commitCount = 0;

  events.forEach(event => {
    if (event.type === 'PushEvent') {
      commitCount += event.payload.commits?.length || 0;
      const date = new Date(event.created_at);
      const hour = date.getHours();
      if (hour >= 5 && hour < 12) morningCommits++;
      else if (hour >= 20 || hour < 4) nightCommits++;
    }
  });

  const activeHour = nightCommits > morningCommits ? "Night Owl 🦉" : "Early Bird 🌅";
  
  // If no events found, default to unknown
  const finalActiveHour = events.length === 0 ? "Mystery Coder 🕵️" : activeHour;

  return {
    user,
    topLanguages,
    totalStars,
    totalForks,
    commitCountEstimate: commitCount,
    activeHour: finalActiveHour,
    topRepo
  };
}