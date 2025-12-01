import { notFound } from 'next/navigation';
import PublicLayout from '@/components/public/PublicLayout';


// Component to render page content
function PageContent({ content }) {
  // Parse content if it's a string
  let parsedContent = {};
  if (content) {
    try {
      parsedContent = typeof content === 'string' ? JSON.parse(content) : content;
    } catch (error) {
      console.error('Failed to parse content:', error);
      parsedContent = {};
    }
  }

  // Use only dynamic content from admin - no static fallbacks

  return (
    <div className="space-y-8">
      {/* History Section - Only show if admin has content */}
      {parsedContent.history && parsedContent.history.trim() && (
        <section>
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">Lịch sử</h2>
          <div 
            className="text-gray-700 leading-relaxed"
            dangerouslySetInnerHTML={{ __html: parsedContent.history }}
          />
        </section>
      )}

      {/* Mission Section - Only show if admin has content */}
      {parsedContent.mission && parsedContent.mission.trim() && (
        <section>
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">Sứ mệnh</h2>
          <div 
            className="text-gray-700 leading-relaxed"
            dangerouslySetInnerHTML={{ __html: parsedContent.mission }}
          />
        </section>
      )}

      {/* Vision Section - Only show if admin has content */}
      {parsedContent.vision && parsedContent.vision.trim() && (
        <section>
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">Tầm nhìn</h2>
          <div 
            className="text-gray-700 leading-relaxed"
            dangerouslySetInnerHTML={{ __html: parsedContent.vision }}
          />
        </section>
      )}

      {/* Values Section - Only show if admin has values */}
      {parsedContent.values && parsedContent.values.length > 0 && (
        <section>
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">Giá trị cốt lõi</h2>
          <ul className="space-y-3">
            {parsedContent.values.map((value, index) => (
              <li key={index} className="flex items-start gap-3">
                <span className="flex-shrink-0 w-2 h-2 bg-green-600 rounded-full mt-2"></span>
                <span className="text-gray-700">{value}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Team Section - Only show if admin has team members */}
      {parsedContent.team && parsedContent.team.length > 0 && (
        <section>
          <h2 className="text-2xl font-semibold text-gray-900 mb-6">Đội ngũ</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {parsedContent.team.map((member, index) => (
              <div key={index} className="text-center">
                {member.avatar && (
                  <img
                    src={member.avatar}
                    alt={member.name}
                    className="w-24 h-24 rounded-full mx-auto mb-4 object-cover"
                  />
                )}
                <h3 className="font-semibold text-gray-900">{member.name}</h3>
                <p className="text-green-600 text-sm">{member.position}</p>
                {member.bio && (
                  <p className="text-gray-600 text-sm mt-2">{member.bio}</p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Show message if no content at all */}
      {(!parsedContent.history || !parsedContent.history.trim()) &&
       (!parsedContent.mission || !parsedContent.mission.trim()) &&
       (!parsedContent.vision || !parsedContent.vision.trim()) &&
       (!parsedContent.values || parsedContent.values.length === 0) &&
       (!parsedContent.team || parsedContent.team.length === 0) && (
        <div className="text-center py-16 text-gray-500">
          <p>Nội dung đang được cập nhật...</p>
        </div>
      )}
    </div>
  );
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

async function getPage(slug) {
  try {
    const res = await fetch(`${API_URL}/api/pages/${slug}`, {
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data.data;
  } catch (error) {
    console.error('Failed to fetch page:', error);
    return null;
  }
}

// Generate metadata for SEO
export async function generateMetadata({ params }) {
  const resolvedParams = await params;
  const page = await getPage(resolvedParams.slug);
  
  if (!page) {
    return {
      title: 'Không tìm thấy trang',
    };
  }

  // Parse seo_meta if it's a string
  let seoMeta = {};
  if (page.seo_meta) {
    try {
      seoMeta = typeof page.seo_meta === 'string' ? JSON.parse(page.seo_meta) : page.seo_meta;
    } catch (error) {
      console.error('Failed to parse seo_meta:', error);
    }
  }

  return {
    title: seoMeta.title || page.title || 'An Nhiên Garden',
    description: seoMeta.description || 'Thiết kế và thi công cảnh quan',
    keywords: seoMeta.keywords || '',
  };
}

// Generate static params for known pages
export async function generateStaticParams() {
  try {
    const res = await fetch(`${API_URL}/api/pages`, {
      cache: 'no-store',
    });
    if (!res.ok) return [];
    
    const data = await res.json();
    const pages = data.data || [];
    
    return pages
      .filter(page => page.slug !== 'home') // Exclude home page
      .map((page) => ({
        slug: page.slug,
      }));
  } catch (error) {
    console.error('Failed to generate static params:', error);
    return [];
  }
}

export default async function PageDetail({ params }) {
  const resolvedParams = await params;
  const page = await getPage(resolvedParams.slug);

  if (!page) {
    notFound();
  }

  return (
    <PublicLayout>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <article>
          <header className="mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              {page.title}
            </h1>
          </header>
          
          <div className="prose prose-lg max-w-none">
            <PageContent content={page.content} />
          </div>
        </article>
      </div>
    </PublicLayout>
  );
}
