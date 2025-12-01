import { Suspense } from 'react';
import { serverAPI } from '@/lib/server-api';
import FaqItemsClient from './FaqItemsClient';

function Loading() {
  return (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-600"></div>
    </div>
  );
}

async function FaqItemsServer() {
  let initialItems = [];
  try {
    const response = await serverAPI.getFaqItems({ page: 1, limit: 10 });
    initialItems = response.data || [];
  } catch (error) {
    console.error('Failed to fetch FAQ items:', error);
  }
  return <FaqItemsClient initialItems={initialItems} />;
}

export default function FaqItemsPage() {
  return (
    <Suspense fallback={<Loading />}>
      <FaqItemsServer />
    </Suspense>
  );
}
