'use client';

import Card, { CardBody, CardHeader } from '@/components/ui/Card';
import {
  FileText,
  Briefcase,
  Images,
  Newspaper,
  Mail,
  Users,
  Eye,
  TrendingUp,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { formatDistanceToNow } from 'date-fns';
import { vi } from 'date-fns/locale';

const iconMap = {
  pages: FileText,
  services: Briefcase,
  albums: Images,
  articles: Newspaper,
  contacts: Mail,
  users: Users,
};

const colorMap = {
  pages: 'bg-blue-500',
  services: 'bg-green-500',
  albums: 'bg-purple-500',
  articles: 'bg-orange-500',
  contacts: 'bg-red-500',
  users: 'bg-indigo-500',
};

const labelMap = {
  pages: 'Trang',
  services: 'Dịch vụ',
  albums: 'Albums',
  articles: 'Tin tức',
  contacts: 'Liên hệ',
  users: 'Người dùng',
};

export default function DashboardClient({ initialStats = {}, initialActivities = [] }) {
  const { user } = useAuth();

  const stats = initialStats.stats || {};

  const statItems = Object.keys(labelMap).map((key) => ({
    title: labelMap[key],
    value: stats[key] || 0,
    icon: iconMap[key],
    color: colorMap[key],
  }));

  const formatTime = (time) => {
    try {
      return formatDistanceToNow(new Date(time), { addSuffix: true, locale: vi });
    } catch {
      return time;
    }
  };

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Xin chào, {user?.full_name || 'Admin'}!
          </h1>
          <p className="text-gray-500 mt-1">
            Đây là tổng quan về website của bạn
          </p>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <Eye className="w-4 h-4" />
          <span>{stats.todayViews || 0} lượt xem hôm nay</span>
          {stats.newContacts > 0 && (
            <>
              <Mail className="w-4 h-4 text-red-500 ml-2" />
              <span className="text-red-500">{stats.newContacts} liên hệ mới</span>
            </>
          )}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {statItems.map((stat) => (
          <Card key={stat.title} className="overflow-hidden">
            <CardBody className="p-4">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${stat.color}`}>
                  <stat.icon className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                  <p className="text-xs text-gray-500">{stat.title}</p>
                </div>
              </div>
            </CardBody>
          </Card>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent Activities */}
        <Card>
          <CardHeader>
            <h2 className="text-lg font-semibold text-gray-900">
              Hoạt động gần đây
            </h2>
          </CardHeader>
          <CardBody className="p-0">
            {initialActivities.length === 0 ? (
              <div className="px-6 py-8 text-center text-gray-500">
                Chưa có hoạt động nào
              </div>
            ) : (
              <ul className="divide-y divide-gray-200">
                {initialActivities.map((activity, index) => (
                  <li key={index} className="px-6 py-4 hover:bg-gray-50">
                    <div className="flex justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-900">
                          {activity.action}
                        </p>
                        <p className="text-sm text-gray-500">{activity.item}</p>
                      </div>
                      <span className="text-xs text-gray-400">
                        {formatTime(activity.time)}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardBody>
        </Card>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <h2 className="text-lg font-semibold text-gray-900">
              Thao tác nhanh
            </h2>
          </CardHeader>
          <CardBody>
            <div className="grid grid-cols-2 gap-3">
              <a
                href="/admin/news/articles/new"
                className="flex items-center gap-3 p-4 rounded-lg border border-gray-200 hover:border-blue-500 hover:bg-blue-50 transition-colors"
              >
                <Newspaper className="w-5 h-5 text-blue-600" />
                <span className="text-sm font-medium">Viết bài mới</span>
              </a>
              <a
                href="/admin/media"
                className="flex items-center gap-3 p-4 rounded-lg border border-gray-200 hover:border-blue-500 hover:bg-blue-50 transition-colors"
              >
                <Images className="w-5 h-5 text-blue-600" />
                <span className="text-sm font-medium">Upload ảnh</span>
              </a>
              <a
                href="/admin/services/new"
                className="flex items-center gap-3 p-4 rounded-lg border border-gray-200 hover:border-blue-500 hover:bg-blue-50 transition-colors"
              >
                <Briefcase className="w-5 h-5 text-blue-600" />
                <span className="text-sm font-medium">Thêm dịch vụ</span>
              </a>
              <a
                href="/admin/contacts"
                className="flex items-center gap-3 p-4 rounded-lg border border-gray-200 hover:border-blue-500 hover:bg-blue-50 transition-colors"
              >
                <Mail className="w-5 h-5 text-blue-600" />
                <span className="text-sm font-medium">Xem liên hệ</span>
              </a>
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
