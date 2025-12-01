import "./globals.css";
import Providers from "./providers";

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

async function getSettings() {
  try {
    const res = await fetch(`${API_URL}/api/settings`, {
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data.data;
  } catch (error) {
    console.error('Failed to fetch settings:', error);
    return null;
  }
}

export async function generateMetadata() {
  const settings = await getSettings();
  
  return {
    title: {
      default: settings?.site_name || 'An Nhiên Garden',
      template: '%s | ' + (settings?.site_name || 'An Nhiên Garden')
    },
    description: settings?.site_description || 'Thi công và thiết kế cảnh quan',
    keywords: settings?.seo_keywords || '',
    icons: {
      icon: settings?.site_favicon || '/favicon.ico',
    },
  };
}

export default function RootLayout({ children }) {
  return (
    <html lang="vi">
      <body className="antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
