'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  FileText,
  Briefcase,
  Images,
  HelpCircle,
  Newspaper,
  Mail,
  Settings,
  Users,
  FolderOpen,
  ChevronDown,
  LogOut,
  Menu,
  Package,
} from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';

const menuItems = [
  {
    title: 'Dashboard',
    href: '/admin',
    icon: LayoutDashboard,
  },
  {
    title: 'Trang',
    href: '/admin/pages',
    icon: FileText,
  },
  {
    title: 'Dịch vụ',
    href: '/admin/services',
    icon: Briefcase,
  },
  {
    title: 'Thư viện ảnh',
    href: '/admin/gallery',
    icon: Images,
  },
  {
    title: 'Sản phẩm',
    icon: Package,
    children: [
      { title: 'Danh mục', href: '/admin/products/categories' },
      { title: 'Danh sách', href: '/admin/products/list' },
    ],
  },
  {
    title: 'Tin tức',
    icon: Newspaper,
    children: [
      { title: 'Danh mục', href: '/admin/news/categories' },
      { title: 'Bài viết', href: '/admin/news/articles' },
      { title: 'Tags', href: '/admin/news/tags' },
    ],
  },
  {
    title: 'FAQ',
    icon: HelpCircle,
    children: [
      { title: 'Danh mục', href: '/admin/faq/categories' },
      { title: 'Câu hỏi', href: '/admin/faq/items' },
    ],
  },
  {
    title: 'Liên hệ',
    href: '/admin/contacts',
    icon: Mail,
  },
  {
    title: 'Media',
    href: '/admin/media',
    icon: FolderOpen,
  },
  {
    title: 'Menu',
    href: '/admin/menus',
    icon: Menu,
  },
  {
    title: 'Người dùng & Quyền',
    icon: Users,
    children: [
      { title: 'Người dùng', href: '/admin/users' },
      { title: 'Vai trò', href: '/admin/roles' },
      { title: 'Quyền hạn', href: '/admin/permissions' },
    ],
  },
  {
    title: 'Cài đặt',
    href: '/admin/settings',
    icon: Settings,
  },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { logout, user } = useAuth();
  const [openMenus, setOpenMenus] = useState({});

  const toggleMenu = (title) => {
    setOpenMenus((prev) => ({
      ...prev,
      [title]: !prev[title],
    }));
  };

  const isActive = (href) => {
    if (href === '/admin') {
      return pathname === '/admin';
    }
    // Exact match or starts with href followed by /
    return pathname === href || pathname.startsWith(href + '/');
  };

  return (
    <aside className="w-64 bg-gray-900 text-white min-h-screen flex flex-col fixed left-0 top-0 z-40">
      {/* Logo */}
      <div className="p-4 border-b border-gray-700">
        <h1 className="text-xl font-bold text-center">Admin CMS</h1>
      </div>

      {/* User Info */}
      <div className="p-4 border-b border-gray-700">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center">
            {user?.full_name?.charAt(0).toUpperCase() || 'A'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{user?.full_name || 'Admin'}</p>
            <p className="text-xs text-gray-400 truncate">{user?.role || 'admin'}</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 overflow-y-auto">
        <ul className="space-y-1">
          {menuItems.map((item) => (
            <li key={item.title}>
              {item.children ? (
                <div>
                  <button
                    onClick={() => toggleMenu(item.title)}
                    className={`w-full flex items-center justify-between px-4 py-2.5 rounded-lg text-sm transition-colors hover:bg-gray-800 ${
                      item.children.some((child) => isActive(child.href))
                        ? 'bg-gray-800 text-white'
                        : 'text-gray-300'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <item.icon className="w-5 h-5" />
                      {item.title}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 transition-transform ${
                        openMenus[item.title] ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {openMenus[item.title] && (
                    <ul className="mt-1 ml-4 pl-4 border-l border-gray-700 space-y-1">
                      {item.children.map((child) => (
                        <li key={child.href}>
                          <Link
                            href={child.href}
                            className={`block px-4 py-2 rounded-lg text-sm transition-colors hover:bg-gray-800 ${
                              isActive(child.href)
                                ? 'bg-blue-600 text-white'
                                : 'text-gray-300'
                            }`}
                          >
                            {child.title}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ) : (
                <Link
                  href={item.href}
                  className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm transition-colors hover:bg-gray-800 ${
                    isActive(item.href)
                      ? 'bg-blue-600 text-white'
                      : 'text-gray-300'
                  }`}
                >
                  <item.icon className="w-5 h-5" />
                  {item.title}
                </Link>
              )}
            </li>
          ))}
        </ul>
      </nav>

      {/* Logout */}
      <div className="p-4 border-t border-gray-700">
        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm text-gray-300 hover:bg-gray-800 transition-colors"
        >
          <LogOut className="w-5 h-5" />
          Đăng xuất
        </button>
      </div>
    </aside>
  );
}
