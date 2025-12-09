import { LinkedInStats } from '../types';

// Since we cannot scrape LinkedIn client-side due to CORS and auth, 
// we generate a "Simulation" based on the URL name for the fun factor.
export async function fetchLinkedInData(url: string): Promise<LinkedInStats> {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 1500));

  let username = 'Unknown';
  try {
    // Extract username from url like https://www.linkedin.com/in/john-doe/
    const match = url.match(/linkedin\.com\/in\/([^\/]+)/);
    if (match && match[1]) {
      username = match[1];
    } else {
      // Fallback if user just typed a name
      username = url.replace('https://', '').replace('www.', '').split('/')[0];
    }
  } catch (e) {
    username = 'LinkedIn User';
  }

  // Format name nicely (john-doe -> John Doe)
  const name = username
    .split('-')
    .map(w => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');

  // Generate deterministic-ish random stats based on name length
  const seed = name.length;
  const connections = 500 + (seed * 42) % 5000;
  const postsViewed = 1000 + (seed * 123) % 10000;
  
  // Mock Skills - The "Corporate Buzzword" list
  const buzzwords = [
    "Synergy", "Thought Leadership", "Scalability", "Deep Dives", 
    "Circle Back", "Strategic Vision", "Growth Hacking", 
    "Paradigm Shifts", "Blue Sky Thinking", "Leveraging Assets"
  ];
  
  // Shuffle and pick top 5
  const shuffled = buzzwords.sort(() => 0.5 - Math.random());
  const topSkills = shuffled.slice(0, 5).map((word, idx) => ({
    name: word,
    value: 10 + Math.floor(Math.random() * 50) // Mock "Endorsements"
  })).sort((a, b) => b.value - a.value);

  return {
    user: {
      name: name,
      username: username,
      // Generic professional avatar placeholder
      avatar_url: `https://ui-avatars.com/api/?name=${name}&background=0A66C2&color=fff&size=200`,
      headline: "Visionary | Builder | ex-FAANG | 10x Engineer",
    },
    topSkills,
    totalConnections: connections,
    postsViewed: postsViewed,
    coffeeChats: 50 + (seed * 5) % 200,
    activeHour: "During the All-Hands 🤝"
  };
}