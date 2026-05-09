import React, { useEffect, useState } from 'react';
import { Newspaper, Search, RefreshCw } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { ThemeToggle } from '../components/ThemeToggle';

interface Article {
  article_id: string;
  title: string;
  source_id: string;
  link: string;
  description?: string;
  image_url?: string;
  pubDate: string;
  category: string[];
  ai_analysis?: {
    summary: string;
    sentiment: string;
    insights: string[];
  };
}

interface AnalyticsData {
  sentiment: { label: string; value: number }[];
  categories: { label: string; value: number }[];
}

const API_BASE = 'http://localhost:8000/api';

const Dashboard: React.FC = () => {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [search, setSearch] = useState('');
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const url = search
        ? `${API_BASE}/articles/?search=${encodeURIComponent(search)}`
        : `${API_BASE}/articles/`;
      const response = await fetch(url);
      if (!response.ok) throw new Error(`Server returned ${response.status}`);
      const data = await response.json();
      setArticles(Array.isArray(data) ? data : []);
    } catch (err: any) {
      console.error('Fetch error:', err);
      setError(err.message || 'Failed to connect to backend');
      setArticles([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSync = async () => {
    try {
      setSyncing(true);
      setError(null);
      const response = await fetch(`${API_BASE}/articles/sync?query=technology`, {
        method: 'POST',
      });
      if (!response.ok) throw new Error(`Sync failed: ${response.status}`);
      await fetchData();
    } catch (err: any) {
      console.error('Sync error:', err);
      setError(err.message || 'Sync failed');
    } finally {
      setSyncing(false);
    }
  };

  const handleReprocess = async () => {
    try {
      setSyncing(true);
      setError(null);
      const response = await fetch(`${API_BASE}/articles/reprocess`, {
        method: 'POST',
      });
      if (!response.ok) throw new Error(`Fix failed: ${response.status}`);
      const data = await response.json();
      console.log('Reprocessed:', data);
      await fetchData();
    } catch (err: any) {
      console.error('Reprocess error:', err);
      setError(err.message || 'Failed to fix articles');
    } finally {
      setSyncing(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchData();
    }, 500);
    return () => clearTimeout(timer);
  }, [search]);

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case 'Positive': return 'text-green-400 bg-green-400/10 border-green-400/20';
      case 'Negative': return 'text-red-400 bg-red-400/10 border-red-400/20';
      default: return 'text-blue-400 bg-blue-400/10 border-blue-400/20';
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors duration-300">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur-md">
        <div className="container mx-auto px-4 flex h-16 items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <Newspaper className="text-white w-5 h-5" />
            </div>
            <h1 className="text-xl font-bold tracking-tight hidden sm:block">NewsIntel AI</h1>
          </div>
          <div className="flex-1 max-w-md relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search intelligence..."
              className="pl-10"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Button
              variant="outline"
              size="sm"
              onClick={handleSync}
              disabled={syncing}
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${syncing ? 'animate-spin' : ''}`} />
              {syncing ? 'Syncing...' : 'Sync News'}
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 pt-8 pb-20 space-y-8">
        {/* Error Banner */}
        {error && (
          <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
            <strong>Connection Error:</strong> {error}
            <p className="mt-1 text-xs text-red-400/70">
              Make sure the backend is running: <code>uvicorn app.main:app --port 8000 --reload</code>
            </p>
          </div>
        )}

        {/* Stats Bar */}
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">
            Latest Intelligence
            <span className="ml-2 text-sm font-normal text-muted-foreground">
              ({articles.length} articles)
            </span>
          </h2>
        </div>

        {/* Articles Grid */}
        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-80 rounded-2xl bg-muted animate-pulse" />
            ))}
          </div>
        ) : articles.length === 0 ? (
          <div className="py-20 text-center">
            <Newspaper className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-xl font-semibold mb-2">No articles yet</h3>
            <p className="text-muted-foreground mb-6">
              Click "Sync News" to fetch the latest articles from NewsData.io
            </p>
            <Button onClick={handleSync} disabled={syncing}>
              <RefreshCw className={`w-4 h-4 mr-2 ${syncing ? 'animate-spin' : ''}`} />
              Sync News Now
            </Button>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {articles.map((article) => (
              <div
                key={article.article_id}
                className="glass rounded-2xl overflow-hidden border border-white/10 hover:shadow-xl transition-all duration-300 group"
              >
                {/* Image */}
                {article.image_url && (
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={article.image_url}
                      alt={article.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                    {article.ai_analysis && (
                      <div className="absolute top-3 right-3">
                        <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold backdrop-blur-md ${getSentimentColor(article.ai_analysis.sentiment)}`}>
                          {article.ai_analysis.sentiment}
                        </span>
                      </div>
                    )}
                  </div>
                )}

                {/* Content */}
                <div className="p-5 space-y-3">
                  <div className="flex justify-between items-start gap-2">
                    <span className="text-xs font-medium text-primary uppercase tracking-wider">
                      {article.source_id}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {new Date(article.pubDate).toLocaleDateString()}
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold line-clamp-2 group-hover:text-primary transition-colors">
                    {article.title}
                  </h3>

                  {/* AI Summary */}
                  {article.ai_analysis && (
                    <div className="space-y-3">
                      <div className="p-3 rounded-lg bg-primary/5 border border-primary/10">
                        <p className="text-sm italic text-foreground/80 leading-relaxed">
                          "{article.ai_analysis.summary}"
                        </p>
                      </div>
                      {article.ai_analysis.insights.length > 0 && (
                        <div className="space-y-1">
                          <h4 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                            Key Insights
                          </h4>
                          <ul className="space-y-1">
                            {article.ai_analysis.insights.slice(0, 3).map((insight, idx) => (
                              <li key={idx} className="text-xs flex gap-2 items-start text-foreground/70">
                                <span className="w-1.5 h-1.5 rounded-full bg-primary mt-1 shrink-0" />
                                {insight}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Footer */}
                  <div className="pt-2 border-t border-white/5">
                    <a
                      href={article.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-medium text-primary hover:underline"
                    >
                      Read Original →
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default Dashboard;
