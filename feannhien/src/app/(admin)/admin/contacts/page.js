import { Suspense } from 'react';
import { serverAPI } from '@/lib/server-api';
import ContactsClient from './ContactsClient';

function ContactsLoading() {
  return (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-600"></div>
    </div>
  );
}

async function ContactsServer() {
  let initialContacts = [];
  let initialPagination = { page: 1, total: 0, totalPages: 1 };
  try {
    const response = await serverAPI.getContacts({ page: 1, limit: 10 });
    initialContacts = response.data || [];
    initialPagination = response.meta || initialPagination;
  } catch (error) {
    console.error('Failed to fetch contacts:', error);
  }
  return <ContactsClient initialContacts={initialContacts} initialPagination={initialPagination} />;
}

export default function ContactsPage() {
  return (
    <Suspense fallback={<ContactsLoading />}>
      <ContactsServer />
    </Suspense>
  );
}
