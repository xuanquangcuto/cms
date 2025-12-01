import { Suspense } from 'react';
import { serverAPI } from '@/lib/server-api';
import ServicesClient from './ServicesClient';

// Loading component
function ServicesLoading() {
  return (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-600"></div>
    </div>
  );
}

// Server Component - fetch initial data
async function ServicesServer() {
  let initialServices = [];
  let initialPagination = { page: 1, total: 0, totalPages: 1 };

  try {
    const response = await serverAPI.getServices({ page: 1, limit: 10 });
    initialServices = response.data || [];
    initialPagination = response.meta || initialPagination;
  } catch (error) {
    console.error('Failed to fetch services:', error);
  }

  return (
    <ServicesClient 
      initialServices={initialServices} 
      initialPagination={initialPagination} 
    />
  );
}

// Main Page Component with Suspense
export default function ServicesPage() {
  return (
    <Suspense fallback={<ServicesLoading />}>
      <ServicesServer />
    </Suspense>
  );
}
