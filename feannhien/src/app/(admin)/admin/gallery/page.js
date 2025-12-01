import { Suspense } from 'react';
import { serverAPI } from '@/lib/server-api';
import GalleryClient from './GalleryClient';

function GalleryLoading() {
  return (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-600"></div>
    </div>
  );
}

async function GalleryServer() {
  let initialAlbums = [];
  try {
    const response = await serverAPI.getAlbums();
    initialAlbums = response.data || [];
  } catch (error) {
    console.error('Failed to fetch albums:', error);
  }
  return <GalleryClient initialAlbums={initialAlbums} />;
}

export default function GalleryPage() {
  return (
    <Suspense fallback={<GalleryLoading />}>
      <GalleryServer />
    </Suspense>
  );
}
