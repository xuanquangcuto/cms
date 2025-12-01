import { Suspense } from 'react';
import { serverAPI } from '@/lib/server-api';
import ProductCategoriesClient from './ProductCategoriesClient';

function Loading() {
  return (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-600"></div>
    </div>
  );
}

async function ProductCategoriesServer() {
  let initialCategories = [];
  try {
    const response = await serverAPI.getProductCategories();
    initialCategories = response.data || [];
  } catch (error) {
    console.error('Failed to fetch product categories:', error);
  }
  return <ProductCategoriesClient initialCategories={initialCategories} />;
}

export default function ProductCategoriesPage() {
  return (
    <Suspense fallback={<Loading />}>
      <ProductCategoriesServer />
    </Suspense>
  );
}
