import React from 'react';
import { Article } from '../types';

interface ArticleCardProps {
  article: Article;
}

export const ArticleCard: React.FC<ArticleCardProps> = ({ article }) => {
  return (
    <div className="p-4 border rounded-lg bg-card shadow-sm">
      <h3 className="font-bold">{article.title}</h3>
      <p className="text-sm text-muted-foreground">{article.source_id}</p>
      <a href={article.link} target="_blank" className="text-xs text-primary underline">Read More</a>
    </div>
  );
};
