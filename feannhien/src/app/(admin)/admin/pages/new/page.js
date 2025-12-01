'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Card, { CardBody, CardHeader } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Textarea from '@/components/ui/Textarea';
import Switch from '@/components/ui/Switch';
import RichTextEditor from '@/components/ui/RichTextEditor';
import { ArrowLeft, Save } from 'lucide-react';
import { pagesAPI } from '@/lib/api';
import toast from 'react-hot-toast';

export default function NewPagePage() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);
  const [form, setForm] = useState({
    title: '',
    slug: '',
    content: '',
    is_active: true,
    seo_meta: {
      title: '',
      description: '',
      keywords: '',
    },
  });
  const [errors, setErrors] = useState({});

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: null }));
    }
    
    // Track if slug was manually edited
    if (field === 'slug') {
      setSlugManuallyEdited(true);
    }
  };

  const handleSeoChange = (field, value) => {
    setForm((prev) => ({
      ...prev,
      seo_meta: { ...prev.seo_meta, [field]: value },
    }));
  };

  const generateSlug = (title) => {
    return title
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  };

  const handleTitleChange = (value) => {
    handleChange('title', value);
    // Auto-generate slug if it hasn't been manually edited
    if (!slugManuallyEdited) {
      setForm((prev) => ({ ...prev, slug: generateSlug(value) }));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!form.title.trim()) newErrors.title = 'Vui lòng nhập tiêu đề';
    if (!form.slug.trim()) newErrors.slug = 'Vui lòng nhập slug';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSaving(true);
    try {
      const response = await pagesAPI.create(form);
      toast.success('Tạo trang thành công');
      router.push('/admin/pages');
    } catch (error) {
      const message = error.response?.data?.message || 'Có lỗi xảy ra';
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/admin/pages" className="p-2 rounded-lg hover:bg-gray-100">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Thêm trang mới</h1>
          <p className="text-gray-500">Tạo một trang mới cho website</p>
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
                  onChange={(e) => handleTitleChange(e.target.value)}
                  error={errors.title}
                  placeholder="Nhập tiêu đề trang"
                />
                <Input
                  label="Slug (đường dẫn)"
                  value={form.slug}
                  onChange={(e) => handleChange('slug', e.target.value)}
                  error={errors.slug}
                  placeholder="duong-dan-trang"
                />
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
              <CardBody>
                <Button type="submit" className="w-full" loading={saving}>
                  <Save className="w-4 h-4" />
                  Tạo trang
                </Button>
              </CardBody>
            </Card>
          </div>
        </div>
      </form>
    </div>
  );
}
