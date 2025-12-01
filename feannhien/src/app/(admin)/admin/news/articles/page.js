import { Suspense } from 'react';
import { serverAPI } from '@/lib/server-api';
import ArticlesClient from './ArticlesClient';

function ArticlesLoading() {
  return (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-600"></div>
    </div>
  );
}

async function ArticlesServer() {
  let initialArticles = [];
  let initialPagination = { page: 1, total: 0, totalPages: 1 };
  try {
    const response = await serverAPI.getArticles({ page: 1, limit: 10 });
    initialArticles = response.data || [];
    initialPagination = response.meta || initialPagination;
  } catch (error) {
    console.error('Failed to fetch articles:', error);
  }
  return <ArticlesClient initialArticles={initialArticles} initialPagination={initialPagination} />;
}

export default function ArticlesPage() {
  return (
    <Suspense fallback={<ArticlesLoading />}>
      <ArticlesServer />
    </Suspense>
  );
}
