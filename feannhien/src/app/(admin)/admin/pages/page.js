import { Suspense } from 'react';
import { serverAPI } from '@/lib/server-api';
import PagesClient from './PagesClient';

// Loading component
function PagesLoading() {
  return (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-600"></div>
    </div>
  );
}

// Server Component - fetch initial data
async function PagesServer() {
  let initialPages = [];
  let initialPagination = { page: 1, total: 0, totalPages: 1 };

  try {
    const response = await serverAPI.getPages({ page: 1, limit: 10 });
    
    if (response.data && response.data.pages) {
      initialPages = response.data.pages || [];
      initialPagination = response.data.pagination || initialPagination;
    } else {
      initialPages = response.data || [];
      initialPagination = response.meta || initialPagination;
    }
  } catch (error) {
    console.error('Failed to fetch pages:', error);
  }

  return (
    <PagesClient 
      initialPages={initialPages} 
      initialPagination={initialPagination} 
    />
  );
}

// Main Page Component with Suspense
export default function PagesPage() {
  return (
    <Suspense fallback={<PagesLoading />}>
      <PagesServer />
    </Suspense>
  );
}
