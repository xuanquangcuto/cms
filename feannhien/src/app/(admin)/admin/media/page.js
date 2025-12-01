import { Suspense } from 'react';
import { serverAPI } from '@/lib/server-api';
import MediaClient from './MediaClient';

function MediaLoading() {
  return (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-600"></div>
    </div>
  );
}

async function MediaServer() {
  let initialMedia = [];
  let initialPagination = { page: 1, total: 0, totalPages: 1 };
  try {
    const response = await serverAPI.getMedia({ page: 1, limit: 20 });
    initialMedia = response.data || [];
    initialPagination = response.meta || initialPagination;
  } catch (error) {
    console.error('Failed to fetch media:', error);
  }
  return <MediaClient initialMedia={initialMedia} initialPagination={initialPagination} />;
}

export default function MediaPage() {
  return (
    <Suspense fallback={<MediaLoading />}>
      <MediaServer />
    </Suspense>
  );
}
