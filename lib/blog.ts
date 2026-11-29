export interface BlogPost {
  id: string;
  title: string;
  date: string;
  excerpt: string;
  content: string;
  image?: string;
  category?: string;
  tags?: string[];
  readingTime?: string;
  author?: {
    name: string;
    handle: string;
    avatar: string;
  };
}

export function calculateReadingTime(text: string): string {
  const wordsPerMinute = 200;
  // Estimate for mixed Thai / English text
  const cleanText = text.replace(/[*#`_\-\n]/g, " ").trim();
  const wordCount = cleanText.length > 0 ? cleanText.split(/\s+/).length : 0;
  const thaiCharCount = (cleanText.match(/[\u0E00-\u0E7F]/g) || []).length;
  // Average reading speed: ~500 Thai characters/min or 200 English words/min
  const minutes = Math.max(1, Math.ceil(wordCount / wordsPerMinute + thaiCharCount / 500));
  return `${minutes} นาที`;
}
