'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import Card, { CardBody, CardHeader } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Textarea from '@/components/ui/Textarea';
import Switch from '@/components/ui/Switch';
import RichTextEditor from '@/components/ui/RichTextEditor';
import { ArrowLeft, Save, History } from 'lucide-react';
import { pagesAPI } from '@/lib/api';
import toast from 'react-hot-toast';

export default function EditPagePage() {
  const router = useRouter();
  const params = useParams();
  const slug = params.slug;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    title: '',
    content: '',
    is_active: true,
    seo_meta: {
      title: '',
      description: '',
      keywords: '',
    },
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    fetchPage();
  }, [slug]);

  const fetchPage = async () => {
    try {
      setLoading(true);
      const response = await pagesAPI.getBySlug(slug);
      const page = response.data.data;

      // Handle content - could be string (HTML) or object (JSON)
      let content = page.content;
      if (typeof content === 'string') {
        // Remove extra quotes if present
        if (content.startsWith('"') && content.endsWith('"')) {
          content = content.slice(1, -1);
        }
        // Unescape quotes
        content = content.replace(/\\"/g, '"');
      } else if (typeof content === 'object' && content !== null) {
        content = JSON.stringify(content, null, 2);
      }

      // Handle seo_meta - extract directly from corrupted data
      let seoMeta = { title: '', description: '', keywords: '' };
      
      if (page.seo_meta) {
        
        // If it's already an object with the fields we need
        if (typeof page.seo_meta === 'object' && page.seo_meta.title) {
          seoMeta = {
            title: page.seo_meta.title || '',
            description: page.seo_meta.description || '',
            keywords: page.seo_meta.keywords || ''
          };
        }
        // If it's a string, try to extract using regex
        else if (typeof page.seo_meta === 'string') {
          const rawString = page.seo_meta;
          
          // Extract title
          const titleMatch = rawString.match(/"title":"([^"]*)"/) || rawString.match(/title['"]:['"]([^'"]*)['"]/);
          if (titleMatch) seoMeta.title = titleMatch[1];
          
          // Extract description  
          const descMatch = rawString.match(/"description":"([^"]*)"/) || rawString.match(/description['"]:['"]([^'"]*)['"]/);
          if (descMatch) seoMeta.description = descMatch[1];
          
          // Extract keywords
          const keyMatch = rawString.match(/"keywords":"([^"]*)"/) || rawString.match(/keywords['"]:['"]([^'"]*)['"]/);
          if (keyMatch) seoMeta.keywords = keyMatch[1];
        }
      }
      

      setForm({
        title: page.title || '',
        content: content || '',
        is_active: page.is_active ?? true,
        seo_meta: seoMeta || { title: '', description: '', keywords: '' },
      });
    } catch (error) {
      if (error.response?.status === 404) {
        toast.error('Trang không tồn tại');
        router.push('/admin/pages');
      } else {
        toast.error('Không thể tải thông tin trang');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: null }));
    }
  };

  const handleSeoChange = (field, value) => {
    setForm((prev) => ({
      ...prev,
      seo_meta: { ...prev.seo_meta, [field]: value },
    }));
  };

  const validate = () => {
    const newErrors = {};
    if (!form.title.trim()) newErrors.title = 'Vui lòng nhập tiêu đề';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSaving(true);
    try {
      await pagesAPI.update(slug, form);
      toast.success('Cập nhật trang thành công');
    } catch (error) {
      const message = error.response?.data?.message || 'Có lỗi xảy ra';
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/admin/pages" className="p-2 rounded-lg hover:bg-gray-100">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{form.title || 'Chỉnh sửa trang'}</h1>
            <p className="text-gray-500">/{slug}</p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <h2 className="font-semibold">Thông tin trang</h2>
              </CardHeader>
              <CardBody className="space-y-4">
                <Input
                  label="Tiêu đề trang"
                  value={form.title}
                  onChange={(e) => handleChange('title', e.target.value)}
                  error={errors.title}
                  placeholder="Nhập tiêu đề trang"
                />
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Slug (đường dẫn)
                  </label>
                  <p className="px-3 py-2 bg-gray-100 rounded-lg text-gray-600">/{slug}</p>
                  <p className="mt-1 text-xs text-gray-500">Slug không thể thay đổi sau khi tạo</p>
                </div>
              </CardBody>
            </Card>

            <Card>
              <CardHeader>
                <h2 className="font-semibold">Nội dung trang</h2>
              </CardHeader>
              <CardBody>
                <RichTextEditor
                  value={form.content}
                  onChange={(value) => handleChange('content', value)}
                  placeholder="Nhập nội dung trang..."
                />
              </CardBody>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Status */}
            <Card>
              <CardHeader>
                <h2 className="font-semibold">Trạng thái</h2>
              </CardHeader>
              <CardBody>
                <Switch
                  label="Kích hoạt trang"
                  checked={form.is_active}
                  onChange={(checked) => handleChange('is_active', checked)}
                />
              </CardBody>
            </Card>

            {/* SEO */}
            <Card>
              <CardHeader>
                <h2 className="font-semibold">Cài đặt SEO</h2>
              </CardHeader>
              <CardBody className="space-y-4">
                <Input
                  label="Meta Title"
                  value={form.seo_meta.title}
                  onChange={(e) => handleSeoChange('title', e.target.value)}
                  placeholder="Tiêu đề SEO"
                />
                <Textarea
                  label="Meta Description"
                  value={form.seo_meta.description}
                  onChange={(e) => handleSeoChange('description', e.target.value)}
                  rows={3}
                  placeholder="Mô tả SEO"
                />
                <Input
                  label="Keywords"
                  value={form.seo_meta.keywords}
                  onChange={(e) => handleSeoChange('keywords', e.target.value)}
                  placeholder="keyword1, keyword2, ..."
                />
              </CardBody>
            </Card>

            {/* Actions */}
            <Card>
              <CardBody className="space-y-3">
                <Button type="submit" className="w-full" loading={saving}>
                  <Save className="w-4 h-4" />
                  Lưu thay đổi
                </Button>
                <Link
                  href={`/admin/pages/${slug}/revisions`}
                  className="flex items-center justify-center gap-2 w-full px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  <History className="w-4 h-4" />
                  Xem lịch sử
                </Link>
              </CardBody>
            </Card>
          </div>
        </div>
      </form>
    </div>
  );
}
