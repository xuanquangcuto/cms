import Link from 'next/link';

// Render menu item with optional children (dropdown)
function MenuItem({ item, isMobile = false }) {
  const hasChildren = item.children && item.children.length > 0;
  const linkClass = isMobile 
    ? "block text-gray-700 hover:text-green-600 transition-colors py-2"
    : "text-gray-700 hover:text-green-600 transition-colors";

  if (hasChildren) {
    return (
      <div className={isMobile ? "" : "relative group"}>
        <button className={`${linkClass} flex items-center gap-1`}>
          {item.title}
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>
        <div className={isMobile 
          ? "pl-4 space-y-2" 
          : "absolute left-0 top-full pt-2 hidden group-hover:block"
        }>
          <div className={isMobile ? "" : "bg-white shadow-lg rounded-lg py-2 min-w-[200px]"}>
            {item.children.map(child => (
              <Link
                key={child.id}
                href={child.url || '/'}
                target={child.target}
                className={isMobile 
                  ? "block text-gray-600 hover:text-green-600 py-1"
                  : "block px-4 py-2 text-gray-700 hover:bg-green-50 hover:text-green-600"
                }
              >
                {child.title}
              </Link>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <Link 
      href={item.url || '/'} 
      target={item.target}
      className={linkClass}
    >
      {item.title}
    </Link>
  );
}

export default function HeaderServer({ settings = {}, menuItems = [], pages = [] }) {
  // Use menuItems from dynamic menu if available, otherwise fall back to pages
  const items = menuItems.length > 0 ? menuItems : pages.filter(p => p.slug !== 'home').map(p => ({
    id: p.id,
    title: p.title,
    url: `/${p.slug}`,
    target: '_self',
    children: []
  }));

  // Add home link if using pages fallback and not already in menu
  const showHomeLink = menuItems.length === 0;

  return (
    <header className="bg-white shadow-sm sticky top-0 z-50">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo - Server rendered */}
          <Link href="/" className="flex items-center gap-2">
            {settings.site_logo ? (
              <img
                src={settings.site_logo}
                alt={settings.site_name || 'Logo'}
                className="h-10 w-auto"
              />
            ) : null}
            <span className="text-xl font-bold text-green-600">
              {settings.site_name || 'An Nhiên Garden'}
            </span>
          </Link>

          {/* Desktop Menu - Server rendered */}
          <div className="hidden md:flex items-center gap-6">
            {showHomeLink && (
              <Link 
                href="/" 
                className="text-gray-700 hover:text-green-600 transition-colors"
              >
                Trang chủ
              </Link>
            )}
            {items.map((item) => (
              <MenuItem key={item.id} item={item} />
            ))}
          </div>

          {/* Mobile Menu - CSS only toggle */}
          <div className="md:hidden">
            <details className="group">
              <summary className="cursor-pointer p-2 list-none">
                <svg className="w-6 h-6 group-open:hidden" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
                <svg className="w-6 h-6 hidden group-open:block" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </summary>
              <div className="absolute top-16 left-0 right-0 bg-white border-t shadow-lg z-40">
                <div className="max-w-7xl mx-auto px-4 py-4 space-y-2">
                  {showHomeLink && (
                    <Link
                      href="/"
                      className="block text-gray-700 hover:text-green-600 transition-colors py-2"
                    >
                      Trang chủ
                    </Link>
                  )}
                  {items.map((item) => (
                    <MenuItem key={item.id} item={item} isMobile={true} />
                  ))}
                </div>
              </div>
            </details>
          </div>
        </div>
      </nav>
    </header>
  );
}
