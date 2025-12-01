import { Suspense } from 'react';
import { serverAPI } from '@/lib/server-api';
import FaqCategoriesClient from './FaqCategoriesClient';

function Loading() {
  return (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-600"></div>
    </div>
  );
}

async function FaqCategoriesServer() {
  let initialCategories = [];
  try {
    const response = await serverAPI.getFaqCategories();
    initialCategories = response.data || [];
  } catch (error) {
    console.error('Failed to fetch FAQ categories:', error);
  }
  return <FaqCategoriesClient initialCategories={initialCategories} />;
}

export default function FaqCategoriesPage() {
  return (
    <Suspense fallback={<Loading />}>
      <FaqCategoriesServer />
    </Suspense>
  );
}
