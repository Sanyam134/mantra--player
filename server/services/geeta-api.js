import dotenv from 'dotenv';
import { logger } from '../utils/logger.js';

dotenv.config();

const BASE_URL = process.env.GEETA_API_BASE_URL || 'https://api.bhagavadgita.io/v2';
const API_KEY = process.env.GEETAPRESS_API_KEY;

export const geetaApi = {
  async fetchCategories() {
    try {
      logger.info('Fetching chapters from Bhagavad Gita API...');
      
      const response = await fetch(`${BASE_URL}/chapters/`, {
        headers: {
          'accept': 'application/json',
          // User provided this as "API Key", though it's a URL.
          // We include it in case it's used for some custom gateway auth.
          'X-API-KEY': API_KEY 
        }
      });

      if (!response.ok) {
        throw new Error(`API returned ${response.status}: ${response.statusText}`);
      }

      const chapters = await response.json();
      
      return chapters.map(ch => ({
        id: ch.chapter_number,
        name: ch.translation,
        name_hi: ch.name,
        slug: `chapter-${ch.chapter_number}`,
        description: ch.meaning?.en || ch.summary?.en || ''
      }));
    } catch (err) {
      logger.warn('Failed to fetch real categories, falling back to mock data', { error: err.message });
      
      // Fallback to mock data so the app still runs
      return [
        { id: 1, name: 'Bhagavad Gita', name_hi: 'श्रीमद्भगवद्गीता', slug: 'bhagavad-gita', description: 'The song of God' },
        { id: 2, name: 'Hanuman Chalisa', name_hi: 'हनुमान चालीसा', slug: 'hanuman-chalisa', description: 'Forty verses in praise of Hanuman' }
      ];
    }
  },

  async fetchMantras(categoryId, page = 1) {
    try {
      // Mapping back our categoryId to chapter number
      const chapterNum = categoryId;
      logger.info(`Fetching verses for chapter ${chapterNum} from Bhagavad Gita API...`);

      const response = await fetch(`${BASE_URL}/chapters/${chapterNum}/verses/`, {
        headers: {
          'accept': 'application/json',
          'X-API-KEY': API_KEY
        }
      });

      if (!response.ok) {
        throw new Error(`API returned ${response.status}`);
      }

      const verses = await response.json();

      return verses.map(v => ({
        title: `Verse ${v.verse_number}`,
        title_hi: `श्लोक ${v.verse_number}`,
        shloka: v.text,
        meaning: v.translations?.[0]?.description || v.meaning || '',
        audio_url: null, // Gita API v2 doesn't always provide audio in simple list
        chapter: v.chapter_number,
        verse: v.verse_number,
        tags: ['gita', `chapter${v.chapter_number}`]
      }));
    } catch (err) {
      logger.warn(`Failed to fetch real mantras for chapter ${categoryId}, falling back to mock data`, { error: err.message });
      
      const mockMantras = {
        1: [
          {
            title: 'Arjuna Vishada Yoga',
            title_hi: 'अर्जुनविषादयोग',
            shloka: 'धृतराष्ट्र उवाच |\nधर्मक्षेत्रे कुरुक्षेत्रे समवेता युयुत्सवः |\nमामकाः पाण्डवाश्चैव किमकुर्वत सञ्जय || १-१ ||',
            meaning: 'Dhritarashtra said: O Sanjaya, assembled in the holy field of Kurukshetra and eager to fight, what did my people and the Pandavas do?',
            audio_url: null,
            chapter: 1,
            verse: 1,
            tags: ['gita', 'chapter1']
          }
        ]
      };

      return mockMantras[categoryId] || [];
    }
  },

  async downloadAudio(url, localPath) {
    if (!url) return;
    logger.info(`Downloading audio from ${url} to ${localPath}`);
  }
};
