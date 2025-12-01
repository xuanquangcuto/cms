import { Suspense } from 'react';
import { serverAPI } from '@/lib/server-api';
import ProductsClient from './ProductsClient';

function ProductsLoading() {
  return (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-600"></div>
    </div>
  );
}

async function ProductsServer() {
  let initialProducts = [];
  let initialPagination = { page: 1, total: 0, totalPages: 1 };
  try {
    const response = await serverAPI.getProducts({ page: 1, limit: 10 });
    initialProducts = response.data || [];
    initialPagination = response.meta || initialPagination;
  } catch (error) {
    console.error('Failed to fetch products:', error);
  }
  return <ProductsClient initialProducts={initialProducts} initialPagination={initialPagination} />;
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<ProductsLoading />}>
      <ProductsServer />
    </Suspense>
  );
}
