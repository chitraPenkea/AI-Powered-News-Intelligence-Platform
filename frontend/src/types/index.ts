export interface AIAnalysis {
  summary: string;
  sentiment: 'Positive' | 'Negative' | 'Neutral';
  insights: string[];
}

export interface Article {
  _id?: string;
  article_id: string;
  title: string;
  link: string;
  description?: string;
  content?: string;
  pubDate: string;
  image_url?: string;
  source_id: string;
  category: string[];
  country: string[];
  language: string;
  ai_analysis?: AIAnalysis;
  processed: boolean;
  created_at: string;
}

export interface AnalyticsData {
  sentiment: { label: string; value: number }[];
  categories: { label: string; value: number }[];
}
