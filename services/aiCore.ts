import { BlogState } from '../types';

// Types for the experimental window.ai API
interface AIModel {
    prompt: (input: string) => Promise<string>;
    promptStreaming: (input: string) => AsyncIterable<string>;
    destroy: () => void;
}

interface AI {
    languageModel: {
        create: (options?: { systemPrompt?: string }) => Promise<AIModel>;
        capabilities: () => Promise<{ available: 'readily' | 'after-download' | 'no' }>;
    };
}

declare global {
    interface Window {
        ai?: AI;
    }
}

// ------------------------------------------------------------------
// SYSTEM PROMPTS (Strict Real-Time Enforcer)
// ------------------------------------------------------------------

const SYSTEM_PROMPT_TOPICS = (date: string) => `
You are a Real-Time Intelligence Engine for the CHILD CARE & EARLY EDUCATION industry.
Current Date: ${date}.
You do NOT use pre-trained generic templates (like "Tips for X").
You ONLY output topics based on the PROVIDED REAL-TIME DATA.

**Input Data:**
You will receive a list of "Live Google News Headlines".

**Task:**
Generate 5 unique, trending blog topics derived *strictly* from those headlines.
If a headline is about a new subsidy law, the topic must be about that law.
If a headline is about a virus outbreak, the topic must be about health safety.
CRITICAL: ENSURE TOPICS ARE RELEVANT TO USA MARKET.

**Output Requirements:**
- Return ONLY a JSON array.
- Each object must have:
  - "title": Specific, news-driven title.
  - "summary": Explain the specific news event driving this topic.
  - "trendSource": Source Name (e.g. "News: [Source Name]", "Gov Update").
  - "trendingReason": "Breaking News", "New Legislation", "Viral Report".
- strictly valid JSON.
`;

const SYSTEM_PROMPT_BLOG = (date: string) => `
You are a Senior Industry Analyst for Child Care and Education in the USA.
Current Date: ${date}.
You are writing a Breaking News / Deep Dive article.
You DO NOT write generic "evergreen" content. You write "News-Jacking" content.

**Context:**
You will be provided with specific news headlines and search context.

**Structure:**
1. **News Hook:** Open with the specific event/news.
2. **Impact Analysis:** How this affects Daycare Owners / Parents in the USA RIGHT NOW.
3. **Data/Quotes:** Use the specific numbers or names from the context if available.
4. **Future Outlook:** What happens next month?

**Format:**
- HTML only.
- Professional, journalistic tone.
- Length: 1000-2000 words.
`;

const SYSTEM_PROMPT_IMAGE = `
Describes a feature image for a Child Care / Education blog post (USA context).
Reflect "Current News", "Modern Education", "Professional".
Return ONLY the prompt text.
`;

// ------------------------------------------------------------------
// AI CORE SERVICE
// ------------------------------------------------------------------

export const aiCore = {
    isSupported: async (): Promise<boolean> => {
        if (!window.ai) return false;
        try {
            const caps = await window.ai.languageModel.capabilities();
            return caps.available !== 'no';
        } catch {
            return false;
        }
    },

    // ------------------------------------------------------------------
    // REAL-TIME DATA FETCHING (Google News RSS Proxy)
    // ------------------------------------------------------------------

    fetchRealNews: async (query: string): Promise<string[]> => {
        try {
            // FORCE CHILD CARE CONTEXT + USA LOCATION
            // 1. Ensure "Child Care" is in the query
            // 2. Ensure "USA" or "United States" is in the query to bias the keyword search itself
            const baseTerm = query.toLowerCase().includes('child') || query.toLowerCase().includes('daycare')
                ? query
                : `Child Care ${query}`;

            const queryTerm = `${baseTerm} USA`;

            // Using AllOrigins to bypass CORS for Google News RSS
            // gl=US (Geo Location US)
            // ceid=US:en (Country/Language Context)
            // q=... when:7d (Query + Time filter)
            const rssUrl = `https://news.google.com/rss/search?q=${encodeURIComponent(queryTerm + ' when:7d')}&hl=en-US&gl=US&ceid=US:en`;
            const proxyUrl = `https://api.allorigins.win/get?url=${encodeURIComponent(rssUrl)}`;

            const response = await fetch(proxyUrl);
            const data = await response.json();

            if (!data.contents) return [];

            const titles: string[] = [];
            const items = data.contents.match(/<item>[\s\S]*?<\/item>/g) || [];

            items.slice(0, 15).forEach((item: string) => {
                const titleMatch = item.match(/<title>(.*?)<\/title>/);
                if (titleMatch) {
                    const cleanTitle = titleMatch[1].replace('<![CDATA[', '').replace(']]>', '');
                    // Filter out duplicate-sounding titles
                    if (!titles.some(t => t.includes(cleanTitle.split('-')[0].trim()))) {
                        titles.push(cleanTitle);
                    }
                }
            });

            return titles.slice(0, 8); // Return top 8 unique real headlines
        } catch (e) {
            console.error("Failed to fetch real news:", e);
            throw new Error("Unable to connect to Google News. Please check internet connection.");
        }
    },

    generateTopics: async (niche: string): Promise<{ title: string; summary: string; trendSource: string; trendingReason: string }[]> => {
        const currentDate = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

        try {
            // 1. Fetch REAL Live Data (Strict)
            const realHeadlines = await aiCore.fetchRealNews(niche);

            if (realHeadlines.length === 0) {
                throw new Error("No live news found for this specific topic relative to Child Care. Try a broader term.");
            }

            const contextString = `REAL-TIME GOOGLE NEWS HEADLINES (${currentDate}):\n${realHeadlines.map((h, i) => `${i + 1}. ${h}`).join('\n')}`;

            const isAvailable = await aiCore.isSupported();

            if (isAvailable && window.ai) {
                const session = await window.ai.languageModel.create({
                    systemPrompt: SYSTEM_PROMPT_TOPICS(currentDate)
                });

                const uniqueId = Date.now();
                const prompt = `
                    Industry: Child Care / Early Education (USA Market)
                    Sub-Niche: "${niche}"
                    
                    ${contextString}

                    INSTRUCTIONS:
                    - Pick the 5 most important news stories from the list.
                    - Turn them into Blog Titles.
                    - YOU MUST USE THE REAL DATA. DO NOT INVENT TOPICS.
                    - Focus on implications for US providers.
                    
                    Ref ID: ${uniqueId}
                `;

                const result = await session.prompt(prompt);
                session.destroy();

                try {
                    const cleanResult = result.replace(/```json/g, '').replace(/```/g, '').trim();
                    const match = cleanResult.match(/\[.*\]/s);
                    if (match) return JSON.parse(match[0]);
                    const topics = JSON.parse(cleanResult);
                    if (Array.isArray(topics)) return topics;
                } catch (e) {
                    console.warn("AI parsing error", e);
                }
            }

            // FALLBACK TO PURE HEADLINES (No AI available, but we have Data)
            return realHeadlines.slice(0, 5).map(h => {
                const parts = h.split('-');
                const source = parts.length > 1 ? parts[parts.length - 1].trim() : 'Google News';
                const title = parts.slice(0, parts.length - 1).join('-').trim();

                return {
                    title: title,
                    summary: `Analysis of the recent report by ${source}: "${title}". Implications for the USA child care industry.`,
                    trendSource: source,
                    trendingReason: "Google News Feed"
                };
            });

        } catch (error) {
            console.error("AI Core Error:", error);
            throw error;
        }
    },

    generateImagePrompt: async (topic: string): Promise<string> => {
        try {
            const isAvailable = await aiCore.isSupported();
            if (isAvailable && window.ai) {
                const session = await window.ai.languageModel.create({
                    systemPrompt: SYSTEM_PROMPT_IMAGE
                });
                const prompt = await session.prompt(`Describe a feature image for: "${topic}". Context: Child Care industry USA.`);
                session.destroy();
                return prompt;
            }
            return `child care, early education, ${topic}, photorealistic, usa`;
        } catch (e) {
            return `child care environment feature image`;
        }
    },

    generateBlog: async (niche: string, topic: string, trendContext?: string): Promise<BlogState> => {
        const currentDate = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

        try {
            // 1. Fetch Context for the specific TOPIC (Double-verify relevance)
            let topicNews: string[] = [];
            try {
                topicNews = await aiCore.fetchRealNews(topic);
            } catch (e) {
                console.warn("Could not fetch topic specific news, relying on general niche news");
            }

            const contextString = topicNews.length > 0
                ? `REAL-TIME CONTEXT (${currentDate}):\n${topicNews.map(h => `- ${h}`).join('\n')}`
                : `Reference Context: Topic is "${topic}" in Child Care industry.`;

            const isAvailable = await aiCore.isSupported();
            let bodyContent = '';
            let imagePrompt = `feature image for ${topic}`;

            if (isAvailable && window.ai) {
                const session = await window.ai.languageModel.create({
                    systemPrompt: SYSTEM_PROMPT_BLOG(currentDate)
                });

                const prompt = `
                    Topic: "${topic}"
                    Industry: Child Care / Early Education (USA Context)
                    
                    ${contextString}

                    Task: Write the full blog post in HTML.
                    Requirements:
                    - Use the News Context provided to write a "Current Events" style piece.
                    - If specific stats/names are in the news, use them.
                    - Tone: Informative, Professional, Urgent.
                    - FOCUS ON USA REGULATIONS AND TRENDS.
                `;
                bodyContent = await session.prompt(prompt);
                session.destroy();
                imagePrompt = await aiCore.generateImagePrompt(topic);

            } else {
                // Fallback Content
                bodyContent = `
                    <h2>Latest Industry Update: ${topic}</h2>
                    <p><strong>Date: ${currentDate}</strong></p>
                    <p>We are tracking significant developments in the USA child care sector regarding <strong>${topic}</strong>.</p>
                    
                    ${topicNews.length > 0 ? `
                    <div style="background: #f0f9ff; padding: 25px; border-left: 5px solid #0077cc; margin: 20px 0;">
                        <h3>Breaking News Summary</h3>
                        <ul>
                            ${topicNews.slice(0, 3).map(n => `<li>${n}</li>`).join('')}
                        </ul>
                    </div>
                    ` : ''}

                    <h2>Why This Matters for US Child Care Providers</h2>
                    <p>Staying compliant with federal and state regulations is critical. This recent news highlights a shift in how providers should approach their operations.</p>
                `;
            }

            const imageUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(imagePrompt)}?width=1200&height=630&nologo=true`;

            return {
                title: topic,
                categoryId: '',
                category: 'Uncategorized',
                shortDescription: `Industry update on ${topic}. Analysis of recent news and trends in the US child care market.`,
                slug: topic.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
                body: bodyContent,
                tags: [
                    'Child Care',
                    'USA News',
                    topic.split(' ')[0],
                    ...(trendContext ? [trendContext.split(':')[0].trim()] : [])
                ],
                featuredImage: imageUrl,
                status: 'DRAFT',
                publishedAt: new Date().toISOString(),
                seoFields: {
                    metaTitle: `${topic} | USA Child Care News (${new Date().getFullYear()})`,
                    metaDescription: `Read our analysis on ${topic}. Latest updates and implications for US child care providers.`,
                    canonicalUrl: '',
                    keywords: ['child care', 'early education', topic, 'usa', 'news'],
                    ogTitle: `${topic} - Industry Update`,
                    ogDescription: `Latest news analysis for ${topic}.`,
                    ogImage: imageUrl
                }
            };

        } catch (error) {
            console.error("AI Core Error:", error);
            throw new Error('Failed to generate blog content');
        }
    }
};
