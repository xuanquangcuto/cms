import HeaderServer from './HeaderServer';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

async function getSettings() {
  try {
    const res = await fetch(`${API_URL}/api/settings`, { cache: 'no-store' });
    if (!res.ok) return {};
    const data = await res.json();
    return data.data || {};
  } catch (error) {
    console.error('Failed to fetch settings:', error);
    return {};
  }
}

async function getPages() {
  try {
    const res = await fetch(`${API_URL}/api/pages`, { cache: 'no-store' });
    if (!res.ok) return [];
    const data = await res.json();
    return data.data || [];
  } catch (error) {
    console.error('Failed to fetch pages:', error);
    return [];
  }
}

async function getMenu(location = 'header') {
  try {
    const res = await fetch(`${API_URL}/api/menus/${location}`, { cache: 'no-store' });
    if (!res.ok) return null;
    const data = await res.json();
    return data.data || null;
  } catch (error) {
    console.error('Failed to fetch menu:', error);
    return null;
  }
}

export default async function PublicLayout({ children }) {
  const [settings, pages, headerMenu] = await Promise.all([
    getSettings(),
    getPages(),
    getMenu('header'),
  ]);
  
  // Extract menu items from header menu
  const menuItems = headerMenu?.items || [];

  return (
    <div className="min-h-screen flex flex-col">
      <HeaderServer settings={settings} pages={pages} menuItems={menuItems} />
      <main className="flex-1">
        {children}
      </main>
      <footer className="bg-gray-800 text-white py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p>{settings.footer_copyright || '© 2025 An Nhiên Garden'}</p>
        </div>
      </footer>
    </div>
  );
}
