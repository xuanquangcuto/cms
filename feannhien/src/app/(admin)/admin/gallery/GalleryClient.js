'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Card, { CardBody } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Badge from '@/components/ui/Badge';
import Modal from '@/components/ui/Modal';
import { Plus, Pencil, Trash2, Images, Eye, EyeOff } from 'lucide-react';
import { galleryAPI } from '@/lib/api';
import toast from 'react-hot-toast';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

export default function GalleryClient({ initialAlbums = [] }) {
  const [albums, setAlbums] = useState(initialAlbums);
  const [loading, setLoading] = useState(false);
  const [modal, setModal] = useState({ open: false, mode: 'create', album: null });
  const [form, setForm] = useState({ title: '', slug: '', description: '' });
  const [saving, setSaving] = useState(false);
  const [deleteModal, setDeleteModal] = useState({ open: false, album: null });

  useEffect(() => {
    fetchAlbums();
  }, []);

  const fetchAlbums = async () => {
    try {
      setLoading(true);
      const response = await galleryAPI.getAlbums();
      setAlbums(response.data.data || []);
    } catch (error) {
      toast.error('Không thể tải danh sách album');
    } finally {
      setLoading(false);
    }
  };

  const openCreateModal = () => {
    setForm({ title: '', slug: '', description: '' });
    setModal({ open: true, mode: 'create', album: null });
  };

  const openEditModal = (album) => {
    setForm({
      title: album.title,
      slug: album.slug,
      description: album.description || '',
    });
    setModal({ open: true, mode: 'edit', album });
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
    setForm((prev) => ({
      ...prev,
      title: value,
      slug: modal.mode === 'create' ? generateSlug(value) : prev.slug,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      toast.error('Vui lòng nhập tên album');
      return;
    }

    setSaving(true);
    try {
      if (modal.mode === 'create') {
        await galleryAPI.createAlbum(form);
        toast.success('Tạo album thành công');
      } else {
        await galleryAPI.updateAlbum(modal.album.id, form);
        toast.success('Cập nhật album thành công');
      }
      setModal({ open: false, mode: 'create', album: null });
      fetchAlbums();
    } catch (error) {
      const message = error.response?.data?.message || 'Có lỗi xảy ra';
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (id) => {
    try {
      await galleryAPI.toggleAlbum(id);
      toast.success('Cập nhật trạng thái thành công');
      fetchAlbums();
    } catch (error) {
      toast.error('Có lỗi xảy ra');
    }
  };

  const handleDelete = async () => {
    if (!deleteModal.album) return;
    try {
      await galleryAPI.deleteAlbum(deleteModal.album.id);
      toast.success('Xóa album thành công');
      setDeleteModal({ open: false, album: null });
      fetchAlbums();
    } catch (error) {
      toast.error('Không thể xóa album');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Thư viện ảnh</h1>
          <p className="text-gray-500">Quản lý các album và hình ảnh</p>
        </div>
        <Button onClick={openCreateModal}>
          <Plus className="w-4 h-4" />
          Thêm album
        </Button>
      </div>

      {/* Albums Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-600"></div>
        </div>
      ) : albums.length === 0 ? (
        <Card>
          <CardBody>
            <div className="text-center py-12">
              <Images className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">Chưa có album nào</p>
            </div>
          </CardBody>
        </Card>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {albums.map((album) => (
            <Card key={album.id} className="overflow-hidden group">
              <Link href={`/admin/gallery/${album.id}`}>
                <div className="aspect-video bg-gray-100 relative overflow-hidden">
                  {album.cover_image ? (
                    <img
                      src={`${API_URL}${album.cover_image.thumbnails?.medium || album.cover_image.url}`}
                      alt={album.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Images className="w-12 h-12 text-gray-300" />
                    </div>
                  )}
                  <div className="absolute top-2 right-2">
                    <Badge variant={album.is_active ? 'success' : 'default'}>
                      {album.is_active ? 'Hiển thị' : 'Ẩn'}
                    </Badge>
                  </div>
                </div>
              </Link>
              <CardBody>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="font-medium text-gray-900 truncate">{album.title}</h3>
                    <p className="text-sm text-gray-500">{album.image_count || 0} ảnh</p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => handleToggle(album.id)}
                      className="p-1.5 rounded-lg hover:bg-gray-100"
                      title={album.is_active ? 'Ẩn' : 'Hiển thị'}
                    >
                      {album.is_active ? (
                        <EyeOff className="w-4 h-4 text-gray-500" />
                      ) : (
                        <Eye className="w-4 h-4 text-gray-500" />
                      )}
                    </button>
                    <button
                      onClick={() => openEditModal(album)}
                      className="p-1.5 rounded-lg hover:bg-gray-100"
                    >
                      <Pencil className="w-4 h-4 text-gray-500" />
                    </button>
                    <button
                      onClick={() => setDeleteModal({ open: true, album })}
                      className="p-1.5 rounded-lg hover:bg-red-50"
                    >
                      <Trash2 className="w-4 h-4 text-red-500" />
                    </button>
                  </div>
                </div>
              </CardBody>
            </Card>
          ))}
        </div>
      )}

      {/* Create/Edit Modal */}
      <Modal
        isOpen={modal.open}
        onClose={() => setModal({ open: false, mode: 'create', album: null })}
        title={modal.mode === 'create' ? 'Thêm album' : 'Chỉnh sửa album'}
      >
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <Input
            label="Tên album"
            value={form.title}
            onChange={(e) => handleTitleChange(e.target.value)}
            placeholder="Nhập tên album"
          />
          <Input
            label="Slug"
            value={form.slug}
            onChange={(e) => setForm({ ...form, slug: e.target.value })}
            placeholder="ten-album"
          />
          <Input
            label="Mô tả"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Mô tả album (không bắt buộc)"
          />
          <div className="flex justify-end gap-3 pt-4">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setModal({ open: false, mode: 'create', album: null })}
            >
              Hủy
            </Button>
            <Button type="submit" loading={saving}>
              {modal.mode === 'create' ? 'Tạo' : 'Lưu'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Modal */}
      <Modal
        isOpen={deleteModal.open}
        onClose={() => setDeleteModal({ open: false, album: null })}
        title="Xác nhận xóa"
        size="sm"
      >
        <div className="p-6">
          <p className="text-gray-600">
            Bạn có chắc chắn muốn xóa album{' '}
            <strong>{deleteModal.album?.title}</strong>? Tất cả hình ảnh trong album cũng sẽ bị xóa.
          </p>
          <div className="flex justify-end gap-3 mt-6">
            <Button
              variant="secondary"
              onClick={() => setDeleteModal({ open: false, album: null })}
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
