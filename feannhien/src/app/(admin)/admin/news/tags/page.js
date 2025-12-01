import { Suspense } from 'react';
import { serverAPI } from '@/lib/server-api';
import NewsTagsClient from './NewsTagsClient';

function NewsTagsLoading() {
  return (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-600"></div>
    </div>
  );
}

async function NewsTagsServer() {
  let initialTags = [];
  try {
    const response = await serverAPI.getNewsTags();
    initialTags = response.data || [];
  } catch (error) {
    console.error('Failed to fetch news tags:', error);
  }
  return <NewsTagsClient initialTags={initialTags} />;
}

export default function NewsTagsPage() {
  return (
    <Suspense fallback={<NewsTagsLoading />}>
      <NewsTagsServer />
    </Suspense>
  );
}
