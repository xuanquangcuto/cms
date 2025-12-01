'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import Card, { CardBody, CardHeader } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Textarea from '@/components/ui/Textarea';
import Select from '@/components/ui/Select';
import RichTextEditor from '@/components/ui/RichTextEditor';
import Modal from '@/components/ui/Modal';
import { ArrowLeft, Save, Eye, Image as ImageIcon, Upload } from 'lucide-react';
import { newsAPI, mediaAPI } from '@/lib/api';
import toast from 'react-hot-toast';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

const getImageUrl = (path) => {
  if (!path) return '';
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${API_URL}${cleanPath}`;
};

const statusOptions = [
  { value: 'draft', label: 'Nháp' },
  { value: 'published', label: 'Đã đăng' },
  { value: 'scheduled', label: 'Hẹn giờ' },
];

export default function ArticleFormPage() {
  const router = useRouter();
  const params = useParams();
  const isNew = params.id === 'new';

  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({
    title: '',
    slug: '',
    excerpt: '',
    content: '',
    category_id: '',
    status: 'draft',
    publish_date: '',
    featured_image_id: null,
    seo_meta: {
      title: '',
      description: '',
      keywords: '',
    },
  });
  const [errors, setErrors] = useState({});
  const [selectedImage, setSelectedImage] = useState(null);
  const [imageModal, setImageModal] = useState(false);
  const [mediaList, setMediaList] = useState([]);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);
  const [availableTags, setAvailableTags] = useState([]);
  const [selectedTags, setSelectedTags] = useState([]);

  useEffect(() => {
    fetchCategories();
    fetchTags();
    if (!isNew) {
      fetchArticle();
    }
  }, [params.id]);

  const fetchCategories = async () => {
    try {
      const response = await newsAPI.getCategories();
      setCategories(response.data.data || []);
    } catch (error) {
      console.error('Failed to fetch categories:', error);
    }
  };

  const fetchTags = async () => {
    try {
      const response = await newsAPI.getTags();
      setAvailableTags(response.data.data || []);
    } catch (error) {
      console.error('Failed to fetch tags:', error);
    }
  };

  const fetchArticle = async () => {
    try {
      const response = await newsAPI.getArticleById(params.id);
      const article = response.data.data;
      // Parse seo_meta if it's a string
      let seoMeta = article.seo_meta;
      if (typeof seoMeta === 'string') {
        try { seoMeta = JSON.parse(seoMeta); } catch (e) { seoMeta = {}; }
      }
      
      setForm({
        title: article.title || '',
        slug: article.slug || '',
        excerpt: article.excerpt || '',
        content: article.content || '',
        category_id: article.category_id || '',
        status: article.status || 'draft',
        publish_date: article.publish_date ? article.publish_date.slice(0, 16) : '',
        featured_image_id: article.featured_image_id,
        seo_meta: seoMeta || { title: '', description: '', keywords: '' },
      });
      setSelectedImage(article.featuredImage || null);
      setSelectedTags(article.tags || []);
    } catch (error) {
      toast.error('Không thể tải thông tin bài viết');
      router.push('/admin/news/articles');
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

  const fetchMedia = async () => {
    try {
      const response = await mediaAPI.getList({ limit: 50, type: 'image' });
      setMediaList(response.data.data || []);
    } catch (error) {
      console.error('Failed to fetch media:', error);
    }
  };

  const handleUpload = async (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', files[0]);
      await mediaAPI.upload(formData);
      toast.success('Upload thành công');
      fetchMedia();
    } catch (error) {
      const message = error.response?.data?.message || 'Upload thất bại';
      toast.error(message);
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const openImagePicker = () => {
    fetchMedia();
    setImageModal(true);
  };

  const selectImage = (media) => {
    setSelectedImage(media);
    setForm({ ...form, featured_image_id: media.id });
    setImageModal(false);
  };

  const removeImage = () => {
    setSelectedImage(null);
    setForm({ ...form, featured_image_id: null });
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
      const data = { 
        ...form,
        tags: selectedTags.map(tag => tag.name)
      };
      if (data.category_id === '') delete data.category_id;
      if (data.publish_date === '') delete data.publish_date;

      if (isNew) {
        await newsAPI.createArticle(data);
        toast.success('Tạo bài viết thành công');
      } else {
        await newsAPI.updateArticle(params.id, data);
        toast.success('Cập nhật bài viết thành công');
      }
      router.push('/admin/news/articles');
    } catch (error) {
      const message = error.response?.data?.message || 'Có lỗi xảy ra';
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  const categoryOptions = [
    { value: '', label: 'Chọn danh mục' },
    ...categories.map((cat) => ({ value: cat.id, label: cat.name })),
  ];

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
          href="/admin/news/articles"
          className="p-2 rounded-lg hover:bg-gray-100"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {isNew ? 'Viết bài mới' : 'Chỉnh sửa bài viết'}
          </h1>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <h2 className="font-semibold">Nội dung</h2>
              </CardHeader>
              <CardBody className="space-y-4">
                <Input
                  label="Tiêu đề"
                  value={form.title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  error={errors.title}
                  placeholder="Nhập tiêu đề bài viết"
                />
                <Input
                  label="Slug"
                  value={form.slug}
                  onChange={(e) => handleChange('slug', e.target.value)}
                  error={errors.slug}
                  placeholder="tieu-de-bai-viet"
                />
                <Textarea
                  label="Tóm tắt"
                  value={form.excerpt}
                  onChange={(e) => handleChange('excerpt', e.target.value)}
                  rows={3}
                  placeholder="Mô tả ngắn về bài viết..."
                />
                <RichTextEditor
                  label="Nội dung"
                  value={form.content}
                  onChange={(value) => handleChange('content', value)}
                  placeholder="Nội dung chi tiết bài viết..."
                />
              </CardBody>
            </Card>

          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <h2 className="font-semibold">Xuất bản</h2>
              </CardHeader>
              <CardBody className="space-y-4">
                <Select
                  label="Trạng thái"
                  options={statusOptions}
                  value={form.status}
                  onChange={(e) => handleChange('status', e.target.value)}
                />
                {form.status === 'scheduled' && (
                  <Input
                    label="Ngày đăng"
                    type="datetime-local"
                    value={form.publish_date}
                    onChange={(e) => handleChange('publish_date', e.target.value)}
                  />
                )}
                <Select
                  label="Danh mục"
                  options={categoryOptions}
                  value={form.category_id}
                  onChange={(e) => handleChange('category_id', e.target.value)}
                />
              </CardBody>
            </Card>

            {/* SEO */}
            <Card>
              <CardHeader>
                <h2 className="font-semibold">SEO</h2>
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
                  rows={2}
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

            {/* Featured Image */}
            <Card>
              <CardHeader>
                <h2 className="font-semibold">Ảnh đại diện</h2>
              </CardHeader>
              <CardBody>
                {selectedImage ? (
                  <div className="space-y-3">
                    <img
                      src={getImageUrl(selectedImage.thumbnail_medium || selectedImage.path)}
                      alt="Featured"
                      className="w-full aspect-square object-cover rounded-lg"
                    />
                    <div className="flex gap-2">
                      <Button type="button" variant="secondary" size="sm" className="flex-1" onClick={openImagePicker}>
                        Thay đổi
                      </Button>
                      <Button type="button" variant="danger" size="sm" className="flex-1" onClick={removeImage}>
                        Xóa
                      </Button>
                    </div>
                  </div>
                ) : (
                  <Button type="button" variant="secondary" className="w-full" onClick={openImagePicker}>
                    <ImageIcon className="w-4 h-4" />
                    Chọn ảnh
                  </Button>
                )}
              </CardBody>
            </Card>

            {/* Tags */}
            <Card>
              <CardHeader>
                <h2 className="font-semibold">Tags</h2>
              </CardHeader>
              <CardBody>
                <div className="space-y-3">
                  {/* Selected tags */}
                  {selectedTags.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {selectedTags.map((tag) => (
                        <span
                          key={tag.id}
                          className="inline-flex items-center gap-1 px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full"
                        >
                          #{tag.name}
                          <button
                            type="button"
                            onClick={() => setSelectedTags(selectedTags.filter(t => t.id !== tag.id))}
                            className="hover:text-blue-600"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                  
                  {/* Available tags */}
                  <div>
                    <p className="text-sm text-gray-600 mb-2">Chọn tags:</p>
                    <div className="flex flex-wrap gap-2">
                      {availableTags
                        .filter(tag => !selectedTags.find(st => st.id === tag.id))
                        .map((tag) => (
                          <button
                            key={tag.id}
                            type="button"
                            onClick={() => setSelectedTags([...selectedTags, tag])}
                            className="px-2 py-1 text-xs border border-gray-300 rounded-full hover:bg-gray-50"
                          >
                            #{tag.name}
                          </button>
                        ))}
                    </div>
                    {availableTags.filter(tag => !selectedTags.find(st => st.id === tag.id)).length === 0 && (
                      <p className="text-sm text-gray-500">Tất cả tags đã được chọn</p>
                    )}
                  </div>
                </div>
              </CardBody>
            </Card>

            <Card>
              <CardBody className="space-y-3">
                <Button
                  type="submit"
                  className="w-full"
                  loading={saving}
                >
                  <Save className="w-4 h-4" />
                  {isNew ? 'Đăng bài' : 'Lưu thay đổi'}
                </Button>
                {!isNew && form.status === 'published' && (
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full"
                  >
                    <Eye className="w-4 h-4" />
                    Xem bài viết
                  </Button>
                )}
              </CardBody>
            </Card>
          </div>
        </div>
      </form>

      {/* Image Picker Modal */}
      <Modal
        isOpen={imageModal}
        onClose={() => setImageModal(false)}
        title="Chọn ảnh đại diện"
        size="xl"
      >
        <div className="p-6">
          {/* Upload button */}
          <div className="mb-4">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleUpload}
              className="hidden"
            />
            <Button
              type="button"
              variant="secondary"
              onClick={() => fileInputRef.current?.click()}
              loading={uploading}
            >
              <Upload className="w-4 h-4" />
              Upload ảnh mới
            </Button>
          </div>

          <div className="grid grid-cols-4 sm:grid-cols-6 gap-4 max-h-96 overflow-y-auto">
            {mediaList.map((media) => (
              <button
                key={media.id}
                onClick={() => selectImage(media)}
                className="aspect-square rounded-lg overflow-hidden border-2 border-transparent hover:border-blue-500 transition-colors"
              >
                <img
                  src={getImageUrl(media.thumbnail_small || media.path)}
                  alt={media.alt_text || media.filename}
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
          {mediaList.length === 0 && !uploading && (
            <p className="text-center text-gray-500 py-8">Chưa có ảnh nào</p>
          )}
        </div>
      </Modal>
    </div>
  );
}
