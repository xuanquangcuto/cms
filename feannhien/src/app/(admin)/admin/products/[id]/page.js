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
import { ArrowLeft, Save, Eye, Image as ImageIcon, X, Star, Upload } from 'lucide-react';
import { productsAPI, mediaAPI } from '@/lib/api';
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
  { value: 'archived', label: 'Lưu trữ' },
];

export default function ProductFormPage() {
  const router = useRouter();
  const params = useParams();
  const isNew = params.id === 'new';

  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({
    name: '',
    slug: '',
    sku: '',
    short_description: '',
    description: '',
    price: '',
    sale_price: '',
    category_id: '',
    status: 'draft',
    is_featured: false,
    featured_image_id: null,
    gallery_images: [],
    specifications: {},
    seo_meta: {
      title: '',
      description: '',
      keywords: '',
    },
  });
  const [errors, setErrors] = useState({});
  const [selectedImage, setSelectedImage] = useState(null);
  const [galleryImages, setGalleryImages] = useState([]);
  const [imageModal, setImageModal] = useState({ open: false, mode: 'featured' });
  const [mediaList, setMediaList] = useState([]);
  const [specKey, setSpecKey] = useState('');
  const [specValue, setSpecValue] = useState('');
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    fetchCategories();
    if (!isNew) {
      fetchProduct();
    }
  }, [params.id]);

  const fetchCategories = async () => {
    try {
      const response = await productsAPI.getCategories();
      setCategories(response.data.data || []);
    } catch (error) {
      console.error('Failed to fetch categories:', error);
    }
  };

  const fetchProduct = async () => {
    try {
      const response = await productsAPI.getProductById(params.id);
      const product = response.data.data;
      
      // Parse JSON fields if they're strings
      let seoMeta = product.seo_meta;
      if (typeof seoMeta === 'string') {
        try { seoMeta = JSON.parse(seoMeta); } catch (e) { seoMeta = {}; }
      }
      
      let specs = product.specifications;
      if (typeof specs === 'string') {
        try { specs = JSON.parse(specs); } catch (e) { specs = {}; }
      }
      
      let gallery = product.gallery_images;
      if (typeof gallery === 'string') {
        try { gallery = JSON.parse(gallery); } catch (e) { gallery = []; }
      }
      console.log('Product gallery_images:', product.gallery_images, 'parsed:', gallery);
      
      setForm({
        name: product.name || '',
        slug: product.slug || '',
        sku: product.sku || '',
        short_description: product.short_description || '',
        description: product.description || '',
        price: product.price || '',
        sale_price: product.sale_price || '',
        category_id: product.category_id || '',
        status: product.status || 'draft',
        is_featured: product.is_featured || false,
        featured_image_id: product.featured_image_id,
        gallery_images: gallery || [],
        specifications: specs || {},
        seo_meta: seoMeta || { title: '', description: '', keywords: '' },
      });
      setSelectedImage(product.featuredImage || null);
      
      // Load gallery images from IDs
      if (gallery && gallery.length > 0) {
        loadGalleryImages(gallery);
      }
    } catch (error) {
      toast.error('Không thể tải thông tin sản phẩm');
      router.push('/admin/products/list');
    } finally {
      setLoading(false);
    }
  };

  const fetchMedia = async () => {
    try {
      const response = await mediaAPI.getList({ limit: 50, type: 'image' });
      setMediaList(response.data.data || []);
    } catch (error) {
      console.error('Failed to fetch media:', error);
    }
  };

  const loadGalleryImages = async (imageIds) => {
    try {
      console.log('Loading gallery images for IDs:', imageIds);
      // Fetch media list to get image details
      const response = await mediaAPI.getList({ limit: 100, type: 'image' });
      const allMedia = response.data.data || [];
      console.log('All media:', allMedia.length);
      
      // Filter media that match the gallery IDs
      const galleryMedia = imageIds.map(id => 
        allMedia.find(media => media.id === id)
      ).filter(Boolean); // Remove undefined items
      
      console.log('Gallery media found:', galleryMedia);
      setGalleryImages(galleryMedia);
    } catch (error) {
      console.error('Failed to load gallery images:', error);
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

  const generateSlug = (name) => {
    return name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  };

  const handleNameChange = (value) => {
    handleChange('name', value);
    if (isNew || !form.slug) {
      handleChange('slug', generateSlug(value));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!form.name.trim()) newErrors.name = 'Vui lòng nhập tên sản phẩm';
    if (!form.slug.trim()) newErrors.slug = 'Vui lòng nhập slug';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSaving(true);
    try {
      const data = { ...form };
      if (data.category_id === '') delete data.category_id;
      if (data.price === '') data.price = null;
      if (data.sale_price === '') data.sale_price = null;

      if (isNew) {
        await productsAPI.createProduct(data);
        toast.success('Tạo sản phẩm thành công');
      } else {
        await productsAPI.updateProduct(params.id, data);
        toast.success('Cập nhật sản phẩm thành công');
      }
      router.push('/admin/products/list');
    } catch (error) {
      const message = error.response?.data?.message || 'Có lỗi xảy ra';
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  const openImagePicker = (mode) => {
    fetchMedia();
    setImageModal({ open: true, mode });
  };

  const selectImage = (media) => {
    if (imageModal.mode === 'featured') {
      setSelectedImage(media);
      setForm({ ...form, featured_image_id: media.id });
    } else {
      // Add to gallery
      if (!form.gallery_images.includes(media.id)) {
        setForm({ ...form, gallery_images: [...form.gallery_images, media.id] });
        setGalleryImages([...galleryImages, media]);
      }
    }
    setImageModal({ open: false, mode: 'featured' });
  };

  const removeImage = () => {
    setSelectedImage(null);
    setForm({ ...form, featured_image_id: null });
  };

  const removeGalleryImage = (mediaId) => {
    setForm({ ...form, gallery_images: form.gallery_images.filter((id) => id !== mediaId) });
    setGalleryImages(galleryImages.filter((img) => img.id !== mediaId));
  };

  const addSpecification = () => {
    if (specKey.trim() && specValue.trim()) {
      setForm({
        ...form,
        specifications: { ...form.specifications, [specKey.trim()]: specValue.trim() },
      });
      setSpecKey('');
      setSpecValue('');
    }
  };

  const removeSpecification = (key) => {
    const newSpecs = { ...form.specifications };
    delete newSpecs[key];
    setForm({ ...form, specifications: newSpecs });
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
          href="/admin/products/list"
          className="p-2 rounded-lg hover:bg-gray-100"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {isNew ? 'Thêm sản phẩm mới' : 'Chỉnh sửa sản phẩm'}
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
                  label="Tên sản phẩm"
                  value={form.name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  error={errors.name}
                  placeholder="Nhập tên sản phẩm"
                />
                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="Slug"
                    value={form.slug}
                    onChange={(e) => handleChange('slug', e.target.value)}
                    error={errors.slug}
                    placeholder="ten-san-pham"
                  />
                  <Input
                    label="SKU"
                    value={form.sku}
                    onChange={(e) => handleChange('sku', e.target.value)}
                    placeholder="Mã sản phẩm"
                  />
                </div>
                <Textarea
                  label="Mô tả ngắn"
                  value={form.short_description}
                  onChange={(e) => handleChange('short_description', e.target.value)}
                  rows={3}
                  placeholder="Mô tả ngắn về sản phẩm..."
                />
                <RichTextEditor
                  label="Mô tả chi tiết"
                  value={form.description}
                  onChange={(value) => handleChange('description', value)}
                  placeholder="Nội dung chi tiết sản phẩm..."
                />
              </CardBody>
            </Card>

            {/* Pricing */}
            <Card>
              <CardHeader>
                <h2 className="font-semibold">Giá bán</h2>
              </CardHeader>
              <CardBody className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="Giá gốc"
                    type="number"
                    value={form.price}
                    onChange={(e) => handleChange('price', e.target.value)}
                    placeholder="0"
                  />
                  <Input
                    label="Giá khuyến mãi"
                    type="number"
                    value={form.sale_price}
                    onChange={(e) => handleChange('sale_price', e.target.value)}
                    placeholder="0"
                  />
                </div>
              </CardBody>
            </Card>

            {/* Specifications */}
            <Card>
              <CardHeader>
                <h2 className="font-semibold">Thông số kỹ thuật</h2>
              </CardHeader>
              <CardBody className="space-y-4">
                <div className="flex gap-4">
                  <Input
                    placeholder="Thuộc tính (VD: Kích thước)"
                    value={specKey}
                    onChange={(e) => setSpecKey(e.target.value)}
                    className="flex-1"
                  />
                  <Input
                    placeholder="Giá trị (VD: 100x50cm)"
                    value={specValue}
                    onChange={(e) => setSpecValue(e.target.value)}
                    className="flex-1"
                  />
                  <Button type="button" variant="secondary" onClick={addSpecification}>
                    Thêm
                  </Button>
                </div>
                {Object.keys(form.specifications).length > 0 && (
                  <div className="border rounded-lg divide-y">
                    {Object.entries(form.specifications).map(([key, value]) => (
                      <div key={key} className="flex items-center justify-between px-4 py-2">
                        <div>
                          <span className="font-medium">{key}:</span>{' '}
                          <span className="text-gray-600">{value}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeSpecification(key)}
                          className="text-red-500 hover:text-red-700"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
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
                <Select
                  label="Danh mục"
                  options={categoryOptions}
                  value={form.category_id}
                  onChange={(e) => handleChange('category_id', e.target.value)}
                />
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="is_featured"
                    checked={form.is_featured}
                    onChange={(e) => handleChange('is_featured', e.target.checked)}
                    className="rounded border-gray-300"
                  />
                  <label htmlFor="is_featured" className="text-sm text-gray-700 flex items-center gap-1">
                    <Star className="w-4 h-4 text-yellow-500" />
                    Sản phẩm nổi bật
                  </label>
                </div>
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
                      <Button type="button" variant="secondary" size="sm" className="flex-1" onClick={() => openImagePicker('featured')}>
                        Thay đổi
                      </Button>
                      <Button type="button" variant="danger" size="sm" className="flex-1" onClick={removeImage}>
                        Xóa
                      </Button>
                    </div>
                  </div>
                ) : (
                  <Button type="button" variant="secondary" className="w-full" onClick={() => openImagePicker('featured')}>
                    <ImageIcon className="w-4 h-4" />
                    Chọn ảnh
                  </Button>
                )}
              </CardBody>
            </Card>

            {/* Gallery */}
            <Card>
              <CardHeader>
                <h2 className="font-semibold">Thư viện ảnh</h2>
              </CardHeader>
              <CardBody>
                {galleryImages.length > 0 && (
                  <div className="grid grid-cols-3 gap-2 mb-3">
                    {galleryImages.map((img) => (
                      <div key={img.id} className="relative group">
                        <img
                          src={getImageUrl(img.thumbnail_small || img.path)}
                          alt=""
                          className="w-full aspect-square object-cover rounded"
                        />
                        <button
                          type="button"
                          onClick={() => removeGalleryImage(img.id)}
                          className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <X className="w-3 h-3 mx-auto" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                <Button type="button" variant="secondary" size="sm" className="w-full" onClick={() => openImagePicker('gallery')}>
                  <ImageIcon className="w-4 h-4" />
                  Thêm ảnh
                </Button>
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
                  {isNew ? 'Tạo sản phẩm' : 'Lưu thay đổi'}
                </Button>
              </CardBody>
            </Card>
          </div>
        </div>
      </form>

      {/* Image Picker Modal */}
      <Modal
        isOpen={imageModal.open}
        onClose={() => setImageModal({ open: false, mode: 'featured' })}
        title={imageModal.mode === 'featured' ? 'Chọn ảnh đại diện' : 'Thêm ảnh vào thư viện'}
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
