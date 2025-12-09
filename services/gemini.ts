import { GoogleGenAI, Type } from "@google/genai";
import { GitHubStats, LinkedInStats, GeminiInsights, Platform } from '../types';

const API_KEY = process.env.API_KEY || ''; 

export async function generateGeminiInsights(
  stats: GitHubStats | LinkedInStats, 
  platform: Platform
): Promise<GeminiInsights> {
  if (!API_KEY) {
    console.warn("No API Key found. Returning mock data.");
    return {
        personalityTitle: "The Mystery User",
        wittyBio: "API key missing, but you're still awesome.",
        powerLevel: 42,
        codingVibe: "Neutral Good",
        themeSong: "Elevator Music 10 hour loop",
        funFact: "You exist."
    };
  }

  const ai = new GoogleGenAI({ apiKey: API_KEY });

  let prompt = '';

  if (platform === 'github') {
    const s = stats as GitHubStats;
    prompt = `
      Analyze these GitHub stats for user ${s.user.login}:
      - Top Languages: ${s.topLanguages.map(l => l.name).join(', ')}
      - Total Stars: ${s.totalStars}
      - Total Repos: ${s.user.public_repos}
      - Active Time: ${s.activeHour}
      - Bio: ${s.user.bio}
      
      Create a "Spotify Wrapped" style personality profile.
      Be witty, fun, and slightly roasty but mostly celebrating their coding style.
    `;
  } else {
    const s = stats as LinkedInStats;
    prompt = `
      Create a satirical, funny "LinkedIn Wrapped" personality profile for a user named "${s.user.name}".
      
      Mock Data Context:
      - Top Buzzwords used: ${s.topSkills.map(l => l.name).join(', ')}
      - Connections: ${s.totalConnections}
      - Headline: ${s.user.headline}

      The tone should be "Corporate Satire" (think "Silicon Valley" HBO or tech twitter humor). 
      Make fun of corporate speak like "synergy", "touch base", "thought leader".
    `;
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            personalityTitle: { type: Type.STRING, description: "A cool title. GitHub: RPG class. LinkedIn: 'Chief Synergy Officer' or 'LinkedIn Influencer'" },
            wittyBio: { type: Type.STRING, description: "A 2-sentence fun bio." },
            powerLevel: { type: Type.INTEGER, description: "Number 1-100." },
            codingVibe: { type: Type.STRING, description: "Short vibe check phrase." },
            themeSong: { type: Type.STRING, description: "A fake song title." },
            funFact: { type: Type.STRING, description: "A short fun observation." }
          },
          required: ["personalityTitle", "wittyBio", "powerLevel", "codingVibe", "themeSong", "funFact"]
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from Gemini");
    
    return JSON.parse(text) as GeminiInsights;

  } catch (error) {
    console.error("Gemini Error:", error);
    return {
      personalityTitle: platform === 'github' ? "The Code Wanderer" : "The Networking Ninja",
      wittyBio: "The AI couldn't handle your power level.",
      powerLevel: 88,
      codingVibe: "True Neutral",
      themeSong: "404 Not Found Blues",
      funFact: "You broke the simulation."
    };
  }
}