import { Article, AnalyticsData } from '../types';

const API_BASE_URL = 'http://localhost:8000/api';

export const articleService = {
  getArticles: async (params: any) => {
    const url = new URL(`${API_BASE_URL}/articles/`);
    if (params.search) url.searchParams.append('search', params.search);
    
    const response = await fetch(url.toString());
    if (!response.ok) throw new Error('Network response was not ok');
    return response.json();
  },
  
  syncArticles: async (query: string = 'technology') => {
    const response = await fetch(`${API_BASE_URL}/articles/sync?query=${query}`, {
      method: 'POST'
    });
    if (!response.ok) throw new Error('Sync failed');
    return response.json();
  },
  
  getAnalytics: async () => {
    const response = await fetch(`${API_BASE_URL}/articles/analytics`);
    if (!response.ok) throw new Error('Analytics fetch failed');
    return response.json();
  },
};
