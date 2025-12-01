import { Suspense } from 'react';
import { serverAPI } from '@/lib/server-api';
import NewsCategoriesClient from './NewsCategoriesClient';

function Loading() {
  return (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-600"></div>
    </div>
  );
}

async function NewsCategoriesServer() {
  let initialCategories = [];
  try {
    const response = await serverAPI.getNewsCategories();
    initialCategories = response.data || [];
  } catch (error) {
    console.error('Failed to fetch news categories:', error);
  }
  return <NewsCategoriesClient initialCategories={initialCategories} />;
}

export default function NewsCategoriesPage() {
  return (
    <Suspense fallback={<Loading />}>
      <NewsCategoriesServer />
    </Suspense>
  );
}
