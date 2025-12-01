import { Suspense } from 'react';
import { serverAPI } from '@/lib/server-api';
import DashboardClient from './DashboardClient';

function DashboardLoading() {
  return (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-600"></div>
    </div>
  );
}

async function DashboardServer() {
  let initialStats = {};
  let initialActivities = [];
  
  try {
    const [statsResponse, activitiesResponse] = await Promise.all([
      serverAPI.getDashboardStats(),
      serverAPI.getRecentActivities()
    ]);
    initialStats = statsResponse.data || {};
    initialActivities = activitiesResponse.data || [];
  } catch (error) {
    console.error('Failed to fetch dashboard data:', error);
  }
  
  return (
    <DashboardClient 
      initialStats={initialStats} 
      initialActivities={initialActivities} 
    />
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <DashboardServer />
    </Suspense>
  );
}
