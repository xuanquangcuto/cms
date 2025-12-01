import { Suspense } from 'react';
import SettingsServer from './SettingsServer';

// Loading component for Suspense fallback
function SettingsLoading() {
  return (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-600"></div>
    </div>
  );
}

// Server Component - renders on server with proper auth
export default function SettingsPage() {
  return (
    <Suspense fallback={<SettingsLoading />}>
      <SettingsServer />
    </Suspense>
  );
}
