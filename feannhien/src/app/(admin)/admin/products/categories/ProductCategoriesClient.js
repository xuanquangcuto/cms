'use client';

import { useState, useEffect, useRef } from 'react';
import Card, { CardBody } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Textarea from '@/components/ui/Textarea';
import Select from '@/components/ui/Select';
import Table, { TableHead, TableBody, TableRow, TableCell } from '@/components/ui/Table';
import Modal from '@/components/ui/Modal';
import Badge from '@/components/ui/Badge';
import { Plus, Pencil, Trash2, Image as ImageIcon, Upload } from 'lucide-react';
import { productsAPI, mediaAPI } from '@/lib/api';
import toast from 'react-hot-toast';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

const getImageUrl = (path) => {
  if (!path) return '';
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${API_URL}${cleanPath}`;
};

export default function ProductCategoriesClient({ initialCategories = [] }) {
  const [categories, setCategories] = useState(initialCategories);
  const [loading, setLoading] = useState(false);
  const [modal, setModal] = useState({ open: false, mode: 'create', category: null });
  const [form, setForm] = useState({
    name: '',
    description: '',
    parent_id: null,
    featured_image_id: null,
    is_active: true,
    seo_meta: {
      title: '',
      description: '',
      keywords: '',
    },
  });
  const [saving, setSaving] = useState(false);
  const [deleteModal, setDeleteModal] = useState({ open: false, category: null });
  const [imageModal, setImageModal] = useState(false);
  const [mediaList, setMediaList] = useState([]);
  const [selectedImage, setSelectedImage] = useState(null);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const response = await productsAPI.getCategories();
      setCategories(response.data.data || []);
    } catch (error) {
      toast.error('Không thể tải danh sách danh mục');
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

  const openCreateModal = () => {
    setForm({
      name: '',
      description: '',
      parent_id: null,
      featured_image_id: null,
      is_active: true,
      seo_meta: { title: '', description: '', keywords: '' },
    });
    setSelectedImage(null);
    setModal({ open: true, mode: 'create', category: null });
  };

  const openEditModal = (category) => {
    // Parse seo_meta if it's a string
    let seoMeta = category.seo_meta;
    if (typeof seoMeta === 'string') {
      try {
        seoMeta = JSON.parse(seoMeta);
      } catch (e) {
        seoMeta = { title: '', description: '', keywords: '' };
      }
    }
    
    setForm({
      name: category.name,
      description: category.description || '',
      parent_id: category.parent_id,
      featured_image_id: category.featured_image_id,
      is_active: category.is_active,
      seo_meta: seoMeta || { title: '', description: '', keywords: '' },
    });
    setSelectedImage(category.featuredImage || null);
    setModal({ open: true, mode: 'edit', category });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error('Vui lòng nhập tên danh mục');
      return;
    }

    setSaving(true);
    try {
      if (modal.mode === 'create') {
        await productsAPI.createCategory(form);
        toast.success('Tạo danh mục thành công');
      } else {
        await productsAPI.updateCategory(modal.category.id, form);
        toast.success('Cập nhật danh mục thành công');
      }
      setModal({ open: false, mode: 'create', category: null });
      fetchCategories();
    } catch (error) {
      const message = error.response?.data?.message || 'Có lỗi xảy ra';
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteModal.category) return;
    try {
      await productsAPI.deleteCategory(deleteModal.category.id);
      toast.success('Xóa danh mục thành công');
      setDeleteModal({ open: false, category: null });
      fetchCategories();
    } catch (error) {
      const message = error.response?.data?.message || 'Không thể xóa danh mục';
      toast.error(message);
    }
  };

  const openImagePicker = () => {
    fetchMedia();
    setImageModal(true);
  };

  const handleSeoChange = (field, value) => {
    setForm((prev) => ({
      ...prev,
      seo_meta: { ...prev.seo_meta, [field]: value },
    }));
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

  const parentOptions = [
    { value: '', label: 'Không có danh mục cha' },
    ...categories
      .filter((cat) => modal.mode !== 'edit' || cat.id !== modal.category?.id)
      .map((cat) => ({ value: cat.id, label: cat.name })),
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Danh mục sản phẩm</h1>
          <p className="text-gray-500">Quản lý danh mục phân loại sản phẩm</p>
        </div>
        <Button onClick={openCreateModal}>
          <Plus className="w-4 h-4" />
          Thêm danh mục
        </Button>
      </div>

      {/* Table */}
      <Card>
        <CardBody className="p-0">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-600"></div>
            </div>
          ) : categories.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500">Chưa có danh mục nào</p>
            </div>
          ) : (
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell isHeader>Ảnh</TableCell>
                  <TableCell isHeader>Tên danh mục</TableCell>
                  <TableCell isHeader>Slug</TableCell>
                  <TableCell isHeader>Danh mục cha</TableCell>
                  <TableCell isHeader>Trạng thái</TableCell>
                  <TableCell isHeader className="w-24">Thao tác</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {categories.map((category) => (
                  <TableRow key={category.id}>
                    <TableCell>
                      {category.featuredImage ? (
                        <img
                          src={getImageUrl(category.featuredImage.thumbnail_small || category.featuredImage.path)}
                          alt={category.name}
                          className="w-12 h-12 object-cover rounded"
                        />
                      ) : (
                        <div className="w-12 h-12 bg-gray-100 rounded flex items-center justify-center">
                          <ImageIcon className="w-6 h-6 text-gray-400" />
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      <p className="font-medium text-gray-900">{category.name}</p>
                    </TableCell>
                    <TableCell>
                      <p className="text-gray-500">{category.slug}</p>
                    </TableCell>
                    <TableCell>
                      <p className="text-gray-600">{category.parent?.name || '-'}</p>
                    </TableCell>
                    <TableCell>
                      <Badge variant={category.is_active ? 'success' : 'default'}>
                        {category.is_active ? 'Hiển thị' : 'Ẩn'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => openEditModal(category)}
                          className="p-1.5 rounded-lg hover:bg-gray-100"
                        >
                          <Pencil className="w-4 h-4 text-gray-500" />
                        </button>
                        <button
                          onClick={() => setDeleteModal({ open: true, category })}
                          className="p-1.5 rounded-lg hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4 text-red-500" />
                        </button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardBody>
      </Card>

      {/* Create/Edit Modal */}
      <Modal
        isOpen={modal.open}
        onClose={() => setModal({ open: false, mode: 'create', category: null })}
        title={modal.mode === 'create' ? 'Thêm danh mục' : 'Chỉnh sửa danh mục'}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <Input
            label="Tên danh mục"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Nhập tên danh mục"
            required
          />
          <Input
            label="Mô tả"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Mô tả danh mục (không bắt buộc)"
          />
          <Select
            label="Danh mục cha"
            options={parentOptions}
            value={form.parent_id || ''}
            onChange={(e) => setForm({ ...form, parent_id: e.target.value || null })}
          />
          
          {/* Image picker */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Ảnh đại diện</label>
            {selectedImage ? (
              <div className="flex items-center gap-4">
                <img
                  src={getImageUrl(selectedImage.thumbnail_medium || selectedImage.path)}
                  alt="Selected"
                  className="w-24 h-24 object-cover rounded"
                />
                <div className="flex gap-2">
                  <Button type="button" variant="secondary" size="sm" onClick={openImagePicker}>
                    Thay đổi
                  </Button>
                  <Button type="button" variant="danger" size="sm" onClick={removeImage}>
                    Xóa
                  </Button>
                </div>
              </div>
            ) : (
              <Button type="button" variant="secondary" onClick={openImagePicker}>
                <ImageIcon className="w-4 h-4" />
                Chọn ảnh
              </Button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="is_active"
              checked={form.is_active}
              onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
              className="rounded border-gray-300"
            />
            <label htmlFor="is_active" className="text-sm text-gray-700">Hiển thị danh mục</label>
          </div>

          {/* SEO */}
          <div className="border-t pt-4 mt-4">
            <h3 className="font-medium text-gray-900 mb-3">SEO</h3>
            <div className="space-y-3">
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
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setModal({ open: false, mode: 'create', category: null })}
            >
              Hủy
            </Button>
            <Button type="submit" loading={saving}>
              {modal.mode === 'create' ? 'Tạo' : 'Lưu'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Image Picker Modal */}
      <Modal
        isOpen={imageModal}
        onClose={() => setImageModal(false)}
        title="Chọn ảnh"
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

      {/* Delete Modal */}
      <Modal
        isOpen={deleteModal.open}
        onClose={() => setDeleteModal({ open: false, category: null })}
        title="Xác nhận xóa"
        size="sm"
      >
        <div className="p-6">
          <p className="text-gray-600">
            Bạn có chắc chắn muốn xóa danh mục{' '}
            <strong>{deleteModal.category?.name}</strong>?
          </p>
          <p className="text-sm text-red-500 mt-2">
            Lưu ý: Không thể xóa danh mục có danh mục con hoặc sản phẩm.
          </p>
          <div className="flex justify-end gap-3 mt-6">
            <Button
              variant="secondary"
              onClick={() => setDeleteModal({ open: false, category: null })}
            >
              Hủy
            </Button>
            <Button variant="danger" onClick={handleDelete}>
              Xóa
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
