import { Suspense } from 'react';
import { serverAPI } from '@/lib/server-api';
import UsersClient from './UsersClient';

function UsersLoading() {
  return (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-600"></div>
    </div>
  );
}

async function UsersServer() {
  let initialUsers = [];
  try {
    const response = await serverAPI.getUsers();
    initialUsers = response.data || [];
  } catch (error) {
    console.error('Failed to fetch users:', error);
  }
  return <UsersClient initialUsers={initialUsers} />;
}

export default function UsersPage() {
  return (
    <Suspense fallback={<UsersLoading />}>
      <UsersServer />
    </Suspense>
  );
}
