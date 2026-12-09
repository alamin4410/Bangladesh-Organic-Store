/**
 * Personal AI Research & Intelligence Agent
 * Autonomous Daily Morning Briefing Engine (8:00 AM Trigger + 5-Minute Test Mode)
 * Performs real live web research from HuggingFace Daily Papers, Hacker News AI, and arXiv,
 * synthesizes breakthroughs in Bengali (with optional Gemini/OpenAI or live translation),
 * and delivers via WhatsApp Cloud API (with 24h window template fallback) & Telegram.
 */

const fs = require('fs');
const path = require('path');
const https = require('https');
const { loadBackendEnv } = require('../utils/envLoader');
loadBackendEnv();

const whatsappService = require('../services/whatsapp_service');
const telegramBot = require('../telegram_bot_service');

class PersonalAIResearcherAgent {
  constructor() {
    this.name = 'Alamin Personal AI Research Agent';
    this.historyPath = path.join(__dirname, '..', 'logs', 'research_digests.json');
    this.latestDigestPath = path.join(__dirname, '..', 'logs', 'latest_research_digest.txt');
  }

  get recipientPhone() {
    return process.env.OWNER_WHATSAPP || '8801613295859';
  }

  fetchUrl(urlStr, timeoutMs = 8000) {
    return new Promise((resolve, reject) => {
      let settled = false;
      const req = https.get(
        urlStr,
        { headers: { 'User-Agent': 'AlaminAIResearchAgent/2.0' } },
        (res) => {
          let body = '';
          res.on('data', (chunk) => (body += chunk));
          res.on('end', () => {
            if (settled) return;
            settled = true;
            if (res.statusCode >= 400) {
              return reject(new Error(`HTTP ${res.statusCode} for ${urlStr}`));
            }
            resolve(body);
          });
        }
      );
      req.setTimeout(timeoutMs, () => {
        if (settled) return;
        settled = true;
        req.destroy(new Error(`Timeout fetching ${urlStr}`));
      });
      req.on('error', (err) => {
        if (settled) return;
        settled = true;
        reject(err);
      });
    });
  }

  postJson(urlStr, headers, bodyObj, timeoutMs = 15000) {
    return new Promise((resolve, reject) => {
      const payload = JSON.stringify(bodyObj);
      let settled = false;
      const req = https.request(
        urlStr,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Content-Length': Buffer.byteLength(payload),
            ...headers
          }
        },
        (res) => {
          let raw = '';
          res.on('data', (c) => (raw += c));
          res.on('end', () => {
            if (settled) return;
            settled = true;
            try {
              const json = JSON.parse(raw || '{}');
              if (res.statusCode >= 400) {
                return reject(new Error(json.error?.message || `HTTP ${res.statusCode}`));
              }
              resolve(json);
            } catch (e) {
              reject(e);
            }
          });
        }
      );
      req.setTimeout(timeoutMs, () => {
        if (settled) return;
        settled = true;
        req.destroy(new Error('LLM API timeout'));
      });
      req.on('error', (err) => {
        if (settled) return;
        settled = true;
        reject(err);
      });
      req.write(payload);
      req.end();
    });
  }

  getSlotInfo() {
    const dhakaHour = parseInt(
      new Intl.DateTimeFormat('en-US', {
        hour: 'numeric',
        hour12: false,
        timeZone: 'Asia/Dhaka'
      }).format(new Date()),
      10
    );

    if (dhakaHour >= 4 && dhakaHour < 7) {
      return {
        slot: '05:00 AM',
        titleBn: 'ভোর ৫:০০ টার বুলেটিন',
        theme: 'Frontier AI & Deep Reasoning LLMs',
        themeBn: 'ফ্রন্টিয়ার এআই ও ডিপ রিজনিং মডেল',
        hnQuery: 'frontier model OR reasoning LLM OR test-time compute OR deepseek r1 OR o3',
        arxivCat: 'cat:cs.AI+OR+cat:cs.LG'
      };
    }
    if (dhakaHour >= 7 && dhakaHour < 10) {
      return {
        slot: '08:00 AM',
        titleBn: 'সকাল ৮:০০ টার বুলেটিন',
        theme: 'Multimodal Foundation Models & Vision Intelligence',
        themeBn: 'মাল্টিমোডাল মডেল ও কম্পিউটার ভিশন এআই',
        hnQuery: 'multimodal LLM OR vision language model OR video generation diffusion',
        arxivCat: 'cat:cs.CV+OR+cat:cs.AI'
      };
    }
    if (dhakaHour >= 10 && dhakaHour < 13) {
      return {
        slot: '11:00 AM',
        titleBn: 'সকাল ১১:০০ টার বুলেটিন',
        theme: 'Autonomous Multi-Agent Systems & Decision Workflows',
        themeBn: 'স্বায়ত্তশাসিত মাল্টি-এজেন্ট সিস্টেম ও ডিসিশন ওয়ার্কফ্লো',
        hnQuery: 'autonomous agent OR multi-agent systems OR agentic workflow OR tool use LLM',
        arxivCat: 'cat:cs.MA+OR+cat:cs.AI'
      };
    }
    if (dhakaHour >= 13 && dhakaHour < 16) {
      return {
        slot: '02:00 PM',
        titleBn: 'দুপুর ২:০০ টার বুলেটিন',
        theme: 'AI Coding & Software Engineering Agents',
        themeBn: 'এআই কোডিং ও সফটওয়্যার ইঞ্জিনিয়ারিং এজেন্টস',
        hnQuery: 'coding agent OR software engineering AI OR code LLM OR swe-bench',
        arxivCat: 'cat:cs.SE+OR+cat:cs.PL'
      };
    }
    if (dhakaHour >= 16 && dhakaHour < 19) {
      return {
        slot: '05:00 PM',
        titleBn: 'বিকাল ৫:০০ টার বুলেটিন',
        theme: 'Model Architectures, SSMs & Long-Context Intelligence',
        themeBn: 'মডেল আর্কিটেকচার, স্টেট-স্পেস ও লং-কনটেক্সট এআই',
        hnQuery: 'state space model OR linear attention OR mixture of experts OR long context',
        arxivCat: 'cat:cs.CL+OR+cat:cs.LG'
      };
    }
    if (dhakaHour >= 19 && dhakaHour < 22) {
      return {
        slot: '08:00 PM',
        titleBn: 'রাত ৮:০০ টার বুলেটিন',
        theme: 'AI Inference Optimization, Quantization & Latency Reduction',
        themeBn: 'ইনফারেন্স অপটিমাইজেশন, কোয়ান্টাইজেশন ও হাই-স্পিড এআই',
        hnQuery: 'LLM inference optimization OR vLLM OR tensor parallelism OR model quantization',
        arxivCat: 'cat:cs.DC+OR+cat:cs.AI'
      };
    }
    if (dhakaHour >= 22 || dhakaHour < 1) {
      return {
        slot: '11:00 PM',
        titleBn: 'রাত ১১:০০ টার বুলেটিন',
        theme: 'Frontier AI Breakthroughs & Theoretical Innovations',
        themeBn: 'ফ্রন্টিয়ার এআই ব্রেকথ্রু ও থিওরিটিক্যাল ইনোভেশন',
        hnQuery: 'frontier AI breakthrough OR neural scaling laws OR self-improving LLM',
        arxivCat: 'cat:cs.AI+OR+cat:cs.LG'
      };
    }
    return {
      slot: '02:00 AM',
      titleBn: 'রাত ২:০০ টার বুলেটিন',
      theme: 'Autonomous RL & Self-Supervised Alignment',
      themeBn: 'অটোনোমাস রিইনফোর্সমেন্ট লার্নিং ও সেলফ-অ্যালাইনমেন্ট',
      hnQuery: 'reinforcement learning human feedback OR direct preference optimization OR test-time RL',
      arxivCat: 'cat:cs.LG+OR+cat:cs.AI'
    };
  }

  async fetchHuggingFacePapers(customQuery = '') {
    try {
      const raw = await this.fetchUrl('https://huggingface.co/api/daily_papers?limit=15');
      const items = JSON.parse(raw);
      if (!Array.isArray(items)) return [];
      return items
        .filter((it) => it.paper && it.paper.title)
        .map((it) => ({
          id: `hf:${it.paper.id}`,
          source: 'HuggingFace Daily Papers',
          title: it.paper.title.replace(/\s+/g, ' ').trim(),
          summary: (it.paper.summary || '').replace(/\s+/g, ' ').trim().slice(0, 420),
          url: `https://huggingface.co/papers/${it.paper.id}`,
          score: Number(it.paper.upvotes || 10) + 50,
          publishedAt: it.publishedAt || it.paper.publishedAt || new Date().toISOString()
        }));
    } catch (err) {
      console.warn('[Research Agent] HuggingFace fetch warning:', err.message);
      return [];
    }
  }

  async fetchHackerNewsAI(query = 'frontier AI OR reasoning LLM OR autonomous agent OR coding agent') {
    try {
      const q = encodeURIComponent(query);
      const raw = await this.fetchUrl(
        `https://hn.algolia.com/api/v1/search?query=${q}&tags=story&hitsPerPage=12`
      );
      const json = JSON.parse(raw);
      if (!Array.isArray(json.hits)) return [];
      return json.hits
        .filter((h) => h.title && (h.url || h.objectID))
        .map((h) => ({
          id: `hn:${h.objectID}`,
          source: 'Hacker News AI',
          title: h.title.replace(/\s+/g, ' ').trim(),
          summary: (h.story_text ? h.story_text.replace(/<[^>]+>/g, ' ') : h.title).replace(/\s+/g, ' ').trim().slice(0, 380).replace(/\s+\S*$/, ''),
          url: h.url || `https://news.ycombinator.com/item?id=${h.objectID}`,
          score: Number(h.points || 5) + 30,
          publishedAt: h.created_at || new Date().toISOString()
        }));
    } catch (err) {
      console.warn('[Research Agent] Hacker News fetch warning:', err.message);
      return [];
    }
  }

  async fetchArxivPapers(catQuery = 'cat:cs.AI+OR+cat:cs.CL') {
    try {
      const raw = await this.fetchUrl(
        `https://export.arxiv.org/api/query?search_query=${catQuery}&sortBy=submittedDate&sortOrder=descending&max_results=10`
      );
      const entries = raw.match(/<entry>[\s\S]*?<\/entry>/g) || [];
      return entries.map((entry) => {
        const getTag = (tag) => {
          const m = entry.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`));
          return m ? m[1].replace(/\s+/g, ' ').trim() : '';
        };
        const idUrl = getTag('id').replace(/^http:\/\//i, 'https://');
        return {
          id: `arxiv:${idUrl.split('/').pop()}`,
          source: 'arXiv Research',
          title: getTag('title'),
          summary: getTag('summary').slice(0, 420).replace(/\s+\S*$/, ''),
          url: idUrl,
          score: 40,
          publishedAt: getTag('published') || new Date().toISOString()
        };
      }).filter((e) => e.title);
    } catch (err) {
      console.warn('[Research Agent] arXiv fetch warning:', err.message);
      return [];
    }
  }

  async translateToBangla(englishText) {
    if (!englishText) return '';
    const snippet = englishText.slice(0, 450);
    try {
      const q = encodeURIComponent(snippet);
      const raw = await this.fetchUrl(`https://api.mymemory.translated.net/get?q=${q}&langpair=en|bn`, 6000);
      const json = JSON.parse(raw);
      const translated = json?.responseData?.translatedText;
      if (translated && !/MYMEMORY WARNING/i.test(translated)) {
        return translated.trim();
      }
    } catch {}
    return '';
  }

  deriveBanglaTakeaway(item) {
    const text = `${item.title} ${item.summary}`.toLowerCase();
    if (/agent|workflow|tool|autonomous|orchestrat|multi-agent/.test(text)) {
      return 'স্বায়ত্তশাসিত মাল্টি-এজেন্ট কোঅর্ডিনেশন, ডাইনামিক প্ল্যানিং এবং জটিল ডিসিশন ওয়ার্কফ্লো তৈরিতে এই টেকনিক কার্যকর ভুমিকা রাখবে।';
    }
    if (/context|memory|token|efficien|quantiz|cache|fast|latency|inference/.test(text)) {
      return 'লার্জ ল্যাঙ্গুয়েজ মডেলের ইনফারেন্স অপটিমাইজেশন, মেমরি কমপ্রেশন এবং টোকেন এফিশিয়েন্সি উল্লেখযোগ্যভাবে বৃদ্ধি করবে।';
    }
    if (/reasoning|think|math|logic|search|mcts|test-time/.test(text)) {
      return 'ডিপ রিজনিং, টেস্ট-টাইম কম্পিউট স্কেলিং এবং জটিল লজিক্যাল প্রবলেম সলভিংয়ে মডেলের নির্ভুলতা নিশ্চিত করবে।';
    }
    if (/code|coding|software|benchmark|debug|swe/.test(text)) {
      return 'অটোনোমাস এআই সফটওয়্যার ইঞ্জিনিয়ারিং, সেলফ-হিলিং কোড জেনারেশন ও অটোমেটেড ডিবাগিং সিস্টেমে সরাসরি প্রযোজ্য।';
    }
    if (/architecture|transformer|attention|moe|state space|mamba|diffusion/.test(text)) {
      return 'নেক্সট-জেনারেশন ফাউন্ডেশন মডেল আর্কিটেকচার ডিজাইন ও লার্জ-স্কেল প্রি-ট্রেনিং টেকনিকের জন্য গুরুত্বপূর্ণ ভিত্তি।';
    }
    return 'ফ্রন্টিয়ার এআই গবেষণা ও অ্যাডভান্সড মডেল ক্যাপাবিলিটি মূল্যায়নে এটি নতুন অগ্রগতি নির্দেশ করে।';
  }

  async synthesizeWithLLM(candidates, todayBn) {
    const geminiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
    const openaiKey = process.env.OPENAI_API_KEY;
    if (!geminiKey && !openaiKey) return null;

    const prompt = `You are Alamin's Personal Frontier AI Research & Deep Reasoning Intelligence Agent. Focus strictly on Frontier AI, Deep Reasoning LLMs, Autonomous Multi-Agent Systems, AI Coding/Software Engineering Agents, and Model Architectures. Do not include any e-commerce, sales, or commercial shop topics. Given these live AI research items from today (${todayBn}), return strict JSON with shape {"headline":"...","topics":[{"title":"...","description":"...","takeaway":"...","url":"...","source":"..."}],"actionTip":"..."} completely in natural, crisp Bengali (keep technical model/method names clear). Limit to 3 topics.\n\nItems:\n${JSON.stringify(candidates, null, 2)}`;

    try {
      if (geminiKey) {
        const res = await this.postJson(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(geminiKey)}`,
          {},
          {
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: 'application/json' }
          }
        );
        const text = res?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) return JSON.parse(text);
      } else if (openaiKey) {
        const res = await this.postJson(
          'https://api.openai.com/v1/chat/completions',
          { Authorization: `Bearer ${openaiKey}` },
          {
            model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
            response_format: { type: 'json_object' },
            messages: [{ role: 'user', content: prompt }]
          }
        );
        const text = res?.choices?.[0]?.message?.content;
        if (text) return JSON.parse(text);
      }
    } catch (err) {
      console.warn('[Research Agent] LLM synthesis fallback to live translator:', err.message);
    }
    return null;
  }

  loadHistory() {
    try {
      if (fs.existsSync(this.historyPath)) {
        return JSON.parse(fs.readFileSync(this.historyPath, 'utf8'));
      }
    } catch {}
    return { sentIds: [], digests: [] };
  }

  saveHistory(report, digestText, deliveryMeta) {
    try {
      const dir = path.dirname(this.historyPath);
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

      const history = this.loadHistory();
      const newIds = (report.topics || []).map((t) => t.id).filter(Boolean);
      history.sentIds = Array.from(new Set([...newIds, ...(history.sentIds || [])])).slice(0, 150);
      history.digests = [
        {
          timestamp: new Date().toISOString(),
          date: report.date,
          mode: report.researchMode,
          topicsCount: (report.topics || []).length,
          delivery: deliveryMeta
        },
        ...(history.digests || [])
      ].slice(0, 30);

      fs.writeFileSync(this.historyPath, JSON.stringify(history, null, 2), 'utf8');
      fs.writeFileSync(this.latestDigestPath, digestText, 'utf8');
    } catch (err) {
      console.warn('[Research Agent] Failed to save digest archive:', err.message);
    }
  }

  async conductResearch(forcedSlot = null) {
    const todayBn = new Date().toLocaleDateString('bn-BD', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      timeZone: 'Asia/Dhaka'
    });

    const slotInfo = forcedSlot || this.getSlotInfo();

    const [hf, hn, arxiv] = await Promise.all([
      this.fetchHuggingFacePapers(),
      this.fetchHackerNewsAI(slotInfo.hnQuery),
      this.fetchArxivPapers(slotInfo.arxivCat)
    ]);

    const history = this.loadHistory();
    const seen = new Set(history.sentIds || []);

    // Slot-specific offset to ensure 5am, 12pm, 4pm, 10pm pick distinct items from day feeds
    const slotOffset = slotInfo.slot === '05:00 AM' ? 0 :
                       slotInfo.slot === '12:00 PM' ? 3 :
                       slotInfo.slot === '04:00 PM' ? 6 : 9;

    const pickFresh = (arr, offset = 0) => {
      const candidates = arr.filter((item) => !seen.has(item.id));
      if (candidates.length === 0) return arr[offset % Math.max(1, arr.length)];
      return candidates[offset % candidates.length];
    };

    const selected = [
      pickFresh(hf, slotOffset),
      pickFresh(hn, slotOffset),
      pickFresh(arxiv, slotOffset)
    ].filter(Boolean);

    // Fill up to 3 if any feed failed, strictly prioritizing unseen items
    const combined = [...hf, ...hn, ...arxiv];
    for (let i = 0; i < combined.length; i++) {
      if (selected.length >= 3) break;
      const item = combined[(i + slotOffset) % combined.length];
      if (!selected.some((s) => s.id === item.id) && !seen.has(item.id)) {
        selected.push(item);
      }
    }
    // If still less than 3, fallback to remaining available
    for (let i = 0; i < combined.length; i++) {
      if (selected.length >= 3) break;
      const item = combined[(i + slotOffset) % combined.length];
      if (!selected.some((s) => s.id === item.id)) {
        selected.push(item);
      }
    }

    if (selected.length === 0) {
      return {
        date: todayBn,
        slotInfo,
        researchMode: 'OFFLINE_FALLBACK',
        headline: `আজকের ফ্রন্টিয়ার এআই রিসার্চ ও ডিপ রিজনিং বুলেটিন (${slotInfo.titleBn})`,
        topics: [
          {
            id: 'offline-fallback-1',
            source: 'Local Backup',
            title: 'নেটওয়ার্ক সংযোগ বিঘ্নিত — স্বয়ংক্রিয় ব্যাকআপ মোড চালু',
            description: 'HuggingFace, Hacker News এবং arXiv এপিআই সাময়িকভাবে অনুপুস্থিত। পরবর্তীতে স্বয়ংক্রিয় ডিপ রিসার্চ পুনরায় চলবে।',
            takeaway: 'পরবর্তী নির্ধারিত সময়ে সম্পূর্ণ ফ্রেশ রিসার্চ অটোমেটিক ডেলিভার হবে।',
            url: ''
          }
        ],
        actionTip: 'আজকের করণীয়: ফ্রন্টিয়ার এআই পেপারস ও রিজনিং পাইপলাইনের মেথডোলজি পর্যালোচনা করুন।'
      };
    }

    // Try optional LLM synthesis first
    const llmResult = await this.synthesizeWithLLM(selected, todayBn);
    if (llmResult && Array.isArray(llmResult.topics) && llmResult.topics.length > 0) {
      return {
        date: todayBn,
        slotInfo,
        researchMode: 'LIVE_WEB_PLUS_LLM',
        headline: llmResult.headline || `আজকের এআই রিসার্চ আপডেট: ${slotInfo.themeBn}`,
        topics: llmResult.topics.map((t, idx) => ({
          id: selected[idx]?.id || `llm-${idx}`,
          ...t
        })),
        actionTip: llmResult.actionTip || `আজকের করণীয়: ${slotInfo.themeBn} সংক্রান্ত গবেষণাপত্রটির মেথডোলজি বিশ্লেষণ করে প্রয়োগ করুন।`
      };
    }

    // Translate live paper/story titles & summaries into Bengali
    const bnDigits = ['১', '২', '৩'];
    const topics = await Promise.all(
      selected.slice(0, 3).map(async (item, idx) => {
        const [titleBn, summaryBn] = await Promise.all([
          this.translateToBangla(item.title),
          this.translateToBangla(item.summary || item.title)
        ]);
        const displayTitle = titleBn
          ? `${bnDigits[idx] || idx + 1}. ${titleBn} (${item.title})`
          : `${bnDigits[idx] || idx + 1}. ${item.title}`;
        const displayDesc = summaryBn
          ? `${summaryBn}\n🔗 সূত্র (${item.source}): ${item.url}`
          : `${item.summary}\n🔗 সূত্র (${item.source}): ${item.url}`;

        return {
          id: item.id,
          source: item.source,
          url: item.url,
          title: displayTitle,
          description: displayDesc,
          takeaway: this.deriveBanglaTakeaway(item)
        };
      })
    );

    return {
      date: todayBn,
      slotInfo,
      researchMode: 'LIVE_WEB_RESEARCH',
      headline: `আজকের এআই রিসার্চ আপডেট (${slotInfo.titleBn}): ${slotInfo.themeBn}`,
      topics,
      actionTip: `আজকের করণীয়: "${selected[0].title}" গবেষণাপত্রটির মূল মেথডোলজি, রিজনিং টেকনিক ও মডেল আর্কিটেকচার পর্যালোচনা করুন।`
    };
  }

  formatDigest(report) {
    const slotHeader = report.slotInfo?.titleBn || 'দৈনিক এআই রিসার্চ বুলেটিন';
    const themeHeader = report.slotInfo?.themeBn ? `\n🎯 *থিম:* ${report.slotInfo.themeBn}` : '';
    let msg = `🤖 *আল-আমিন এআই পার্সোনাল রিসার্চার — ${slotHeader}*\n`;
    msg += `📅 *তারিখ:* ${report.date}${themeHeader}\n`;
    msg += `🌐 *মোড:* ${report.researchMode}\n`;
    msg += `━━━━━━━━━━━━━━━━━━━━━\n\n`;

    (report.topics || []).forEach((t) => {
      msg += `🔥 *${t.title}*\n`;
      msg += `📝 *বিশ্লেষণ:* ${t.description}\n`;
      msg += `💡 *অটোমেশন টিপস:* ${t.takeaway}\n\n`;
    });

    msg += `━━━━━━━━━━━━━━━━━━━━━\n`;
    msg += `🚀 *আজকের অ্যাকশন টিপস:*\n${report.actionTip}\n\n`;
    msg += `— *Alamin Personal AI Agent* (৪-টাইমস দৈনিক অটোমেশন রিসার্চার) 🤖⚡`;
    return msg;
  }

  async dispatchDailyBriefing({ dryRun = false, forcedSlot = null } = {}) {
    const report = await this.conductResearch(forcedSlot);
    const digest = this.formatDigest(report);
    console.log(`[Research Agent] Generated Live Research Briefing (${report.slotInfo?.titleBn} - ${report.researchMode}):\n\n${digest}`);

    let delivery = { whatsapp: 'skipped', telegram: 'skipped' };

    if (!dryRun) {
      if (whatsappService.CONFIG.token) {
        try {
          // Check if custom branded AI research templates are approved by Meta
          let templateToSend = null;
          let templateComponents = [];

          try {
            const wabaId = process.env.WHATSAPP_BUSINESS_ACCOUNT_ID;
            const tUrl = `https://graph.facebook.com/v21.0/${wabaId}/message_templates?fields=name,status`;
            const tRes = await fetch(tUrl, { headers: { Authorization: `Bearer ${whatsappService.CONFIG.token}` } });
            const tData = await tRes.json();
            const approvedList = (tData.data || []).filter(t => t.status === 'APPROVED').map(t => t.name);

            const researchSummary = (report.topics || [])
              .map((t, idx) => `${idx + 1}. ${t.title.replace(/^[০-৯\d\.\s]+/, '').replace(/[\r\n\t]+/g, ' ').replace(/\s{2,}/g, ' ').trim()}`)
              .join(' • ')
              .slice(0, 450);

            if (approvedList.includes('alamin_ai_research_digest_v1')) {
              templateToSend = 'alamin_ai_research_digest_v1';
              templateComponents = [
                {
                  type: 'body',
                  parameters: [
                    { type: 'text', text: report.slotInfo?.titleBn || 'দৈনিক এআই রিসার্চ বুলেটিন' },
                    { type: 'text', text: researchSummary || 'নতুন ফ্রন্টিয়ার এআই পেপার আপডেট প্রস্তুত।' }
                  ]
                }
              ];
            } else if (approvedList.includes('alamin_system_alert_v1')) {
              templateToSend = 'alamin_system_alert_v1';
              templateComponents = [
                {
                  type: 'body',
                  parameters: [
                    { type: 'text', text: 'Alamin AI Automation' },
                    { type: 'text', text: report.slotInfo?.titleBn || 'দৈনিক এআই রিসার্চ বুলেটিন' },
                    { type: 'text', text: researchSummary || 'নতুন ফ্রন্টিয়ার এআই পেপার আপডেট প্রস্তুত।' }
                  ]
                }
              ];
            }
          } catch (tCheckErr) {
            console.warn('[Research Agent] Template check warning:', tCheckErr.message);
          }

          if (templateToSend) {
            const tmplRes = await whatsappService.sendTemplateMessage(
              this.recipientPhone,
              templateToSend,
              'en_US',
              templateComponents
            );
            delivery.whatsapp_template = tmplRes?.messages?.[0]?.message_status || 'accepted';
            console.log(`[Research Agent] WhatsApp template (${templateToSend}) dispatched successfully:`, delivery.whatsapp_template);
          } else {
            console.log('[Research Agent] Custom research templates pending Meta approval; sending full text directly.');
          }

          // Also deliver the full detailed Bengali research text
          try {
            const waRes = await whatsappService.sendTextMessage(this.recipientPhone, digest);
            delivery.whatsapp = waRes.messages?.[0]?.id ? 'text' : 'sent';
          } catch (textErr) {
            delivery.whatsapp = templateToSend ? `template_delivered (full text held: ${textErr.message})` : `text_failed: ${textErr.message}`;
          }

          console.log(`[Research Agent] WhatsApp delivery status: template=${delivery.whatsapp_template || 'none'}, text=${delivery.whatsapp}`);
        } catch (e) {
          delivery.whatsapp = `error: ${e.message}`;
          console.warn(`[Research Agent] WhatsApp delivery error:`, e.message);
        }
      } else {
        delivery.whatsapp = 'token_missing';
      }

      try {
        const tgRes = await telegramBot.sendTelegramNotification(digest);
        delivery.telegram = tgRes.success ? 'sent' : tgRes.reason || 'skipped';
      } catch (e) {
        delivery.telegram = `error: ${e.message}`;
      }

      this.saveHistory(report, digest, delivery);
    } else {
      delivery = { whatsapp: 'dry_run', telegram: 'dry_run' };
    }

    return {
      success: true,
      researchMode: report.researchMode,
      slotInfo: report.slotInfo,
      topicsCount: (report.topics || []).length,
      report,
      digest,
      delivery
    };
  }
}

const agent = new PersonalAIResearcherAgent();
agent.PersonalAIResearcherAgent = PersonalAIResearcherAgent;
module.exports = agent;

if (require.main === module) {
  const dryRun = process.argv.includes('--dry-run');
  const is5Min = process.argv.includes('--interval-5m');
  const slotArg = process.argv.find((a) => a.startsWith('--slot='));
  let forcedSlot = null;
  if (slotArg) {
    const val = slotArg.split('=')[1].toLowerCase();
    if (val === '5am') {
      forcedSlot = {
        slot: '05:00 AM',
        titleBn: 'ভোর ৫:০০ টার বুলেটিন',
        theme: 'Frontier AI & Deep Reasoning LLMs',
        themeBn: 'ফ্রন্টিয়ার এআই ও ডিপ রিজনিং মডেল',
        hnQuery: 'frontier model OR reasoning LLM OR test-time compute OR deepseek r1 OR o3',
        arxivCat: 'cat:cs.AI+OR+cat:cs.LG'
      };
    } else if (val === '12pm') {
      forcedSlot = {
        slot: '12:00 PM',
        titleBn: 'দুপুর ১২:০০ টার বুলেটিন',
        theme: 'Autonomous Multi-Agent Systems & Decision Workflows',
        themeBn: 'স্বায়ত্তশাসিত মাল্টি-এজেন্ট সিস্টেম ও ডিসিশন ওয়ার্কফ্লো',
        hnQuery: 'autonomous agent OR multi-agent systems OR agentic workflow OR tool use LLM',
        arxivCat: 'cat:cs.MA+OR+cat:cs.AI'
      };
    } else if (val === '4pm') {
      forcedSlot = {
        slot: '04:00 PM',
        titleBn: 'বিকেল ৪:০০ টার বুলেটিন',
        theme: 'AI Coding & Software Engineering Agents',
        themeBn: 'এআই কোডিং ও সফটওয়্যার ইঞ্জিনিয়ারিং এজেন্টস',
        hnQuery: 'coding agent OR software engineering AI OR code LLM OR swe-bench',
        arxivCat: 'cat:cs.SE+OR+cat:cs.PL'
      };
    } else if (val === '10pm') {
      forcedSlot = {
        slot: '10:00 PM',
        titleBn: 'রাত ১০:০০ টার বুলেটিন',
        theme: 'Model Architectures & Deep Technical Foundations',
        themeBn: 'মডেল আর্কিটেকচার ও ডিপ টেকনিক্যাল ফাউন্ডেশন',
        hnQuery: 'foundation model architecture OR mixture of experts OR latent reasoning OR state space model',
        arxivCat: 'cat:cs.CL+OR+cat:cs.LG+OR+cat:cs.AI'
      };
    }
  }

  if (is5Min) {
    console.log(`[Research Agent] Running in 5-minute testing interval mode (dryRun=${dryRun})...`);
    agent.dispatchDailyBriefing({ dryRun, forcedSlot });
    setInterval(() => agent.dispatchDailyBriefing({ dryRun, forcedSlot }), 5 * 60 * 1000);
  } else {
    agent.dispatchDailyBriefing({ dryRun, forcedSlot });
  }
}
