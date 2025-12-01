'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import Card, { CardBody, CardHeader } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Textarea from '@/components/ui/Textarea';
import Switch from '@/components/ui/Switch';
import { ArrowLeft, Save } from 'lucide-react';
import { servicesAPI } from '@/lib/api';
import toast from 'react-hot-toast';

export default function ServiceFormPage() {
  const router = useRouter();
  const params = useParams();
  const isNew = params.id === 'new';

  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    title: '',
    slug: '',
    short_description: '',
    description: '',
    icon: '',
    is_active: true,
    seo_meta: {
      title: '',
      description: '',
      keywords: '',
    },
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!isNew) {
      fetchService();
    }
  }, [params.id]);

  const fetchService = async () => {
    try {
      const response = await servicesAPI.getById(params.id);
      const service = response.data.data;
      
      // Handle seo_meta - could be string (JSON) or object
      let seoMeta = service.seo_meta;
      
      if (typeof seoMeta === 'string') {
        try {
          // Remove extra quotes if present
          let cleanJson = seoMeta;
          if (cleanJson.startsWith('"') && cleanJson.endsWith('"')) {
            cleanJson = cleanJson.slice(1, -1);
          }
          // Unescape quotes
          cleanJson = cleanJson.replace(/\\"/g, '"');
          seoMeta = JSON.parse(cleanJson);
        } catch (e) {
          console.error('JSON parse error:', e);
          seoMeta = { title: '', description: '', keywords: '' };
        }
      }
      
      // Extract only the needed fields if it's a mixed object
      if (seoMeta && typeof seoMeta === 'object') {
        seoMeta = {
          title: seoMeta.title || '',
          description: seoMeta.description || '',
          keywords: seoMeta.keywords || ''
        };
      } else {
        seoMeta = { title: '', description: '', keywords: '' };
      }
      
      setForm({
        title: service.title || '',
        slug: service.slug || '',
        short_description: service.short_description || '',
        description: service.description || '',
        icon: service.icon || '',
        is_active: service.is_active ?? true,
        seo_meta: seoMeta,
      });
    } catch (error) {
      toast.error('Không thể tải thông tin dịch vụ');
      router.push('/admin/services');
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
    if (isNew || !form.slug) {
      handleChange('slug', generateSlug(value));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!form.title.trim()) newErrors.title = 'Vui lòng nhập tên dịch vụ';
    if (!form.slug.trim()) newErrors.slug = 'Vui lòng nhập slug';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSaving(true);
    try {
      if (isNew) {
        await servicesAPI.create(form);
        toast.success('Tạo dịch vụ thành công');
      } else {
        await servicesAPI.update(params.id, form);
        toast.success('Cập nhật dịch vụ thành công');
      }
      router.push('/admin/services');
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
      <div className="flex items-center gap-4">
        <Link
          href="/admin/services"
          className="p-2 rounded-lg hover:bg-gray-100"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {isNew ? 'Thêm dịch vụ mới' : 'Chỉnh sửa dịch vụ'}
          </h1>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <h2 className="font-semibold">Thông tin cơ bản</h2>
              </CardHeader>
              <CardBody className="space-y-4">
                <Input
                  label="Tên dịch vụ"
                  value={form.title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  error={errors.title}
                  placeholder="Nhập tên dịch vụ"
                />
                <Input
                  label="Slug"
                  value={form.slug}
                  onChange={(e) => handleChange('slug', e.target.value)}
                  error={errors.slug}
                  placeholder="ten-dich-vu"
                />
                <Textarea
                  label="Mô tả ngắn"
                  value={form.short_description}
                  onChange={(e) => handleChange('short_description', e.target.value)}
                  rows={3}
                  placeholder="Mô tả ngắn về dịch vụ..."
                />
                <Textarea
                  label="Mô tả chi tiết"
                  value={form.description}
                  onChange={(e) => handleChange('description', e.target.value)}
                  rows={6}
                  placeholder="Nội dung chi tiết về dịch vụ..."
                />
                <Input
                  label="Icon (class name)"
                  value={form.icon}
                  onChange={(e) => handleChange('icon', e.target.value)}
                  placeholder="vd: briefcase, settings..."
                />
              </CardBody>
            </Card>

          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Trạng thái */}
            <Card>
              <CardHeader>
                <h2 className="font-semibold">Trạng thái</h2>
              </CardHeader>
              <CardBody>
                <Switch
                  label="Hiển thị dịch vụ"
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

            <Card>
              <CardBody>
                <Button
                  type="submit"
                  className="w-full"
                  loading={saving}
                >
                  <Save className="w-4 h-4" />
                  {isNew ? 'Tạo dịch vụ' : 'Lưu thay đổi'}
                </Button>
              </CardBody>
            </Card>
          </div>
        </div>
      </form>
    </div>
  );
}
