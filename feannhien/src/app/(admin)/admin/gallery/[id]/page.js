'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import Card, { CardBody } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import { ArrowLeft, Upload, Trash2, GripVertical, Image as ImageIcon } from 'lucide-react';
import { galleryAPI, mediaAPI } from '@/lib/api';
import toast from 'react-hot-toast';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

export default function AlbumDetailPage() {
  const router = useRouter();
  const params = useParams();
  const [album, setAlbum] = useState(null);
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [deleteModal, setDeleteModal] = useState({ open: false, image: null });
  const [editModal, setEditModal] = useState({ open: false, image: null });
  const [editForm, setEditForm] = useState({ alt_text: '', caption: '' });
  const fileInputRef = useRef(null);

  useEffect(() => {
    fetchAlbum();
    fetchImages();
  }, [params.id]);

  const fetchAlbum = async () => {
    try {
      const response = await galleryAPI.getAlbumById(params.id);
      setAlbum(response.data.data);
    } catch (error) {
      toast.error('Không thể tải thông tin album');
      router.push('/admin/gallery');
    }
  };

  const fetchImages = async () => {
    try {
      setLoading(true);
      const response = await galleryAPI.getImages(params.id);
      setImages(response.data.data || []);
    } catch (error) {
      toast.error('Không thể tải danh sách ảnh');
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    try {
      // Upload files to media first
      const formData = new FormData();
      for (let i = 0; i < files.length; i++) {
        formData.append('files', files[i]);
      }
      const uploadResponse = await mediaAPI.uploadMultiple(formData);
      const mediaIds = uploadResponse.data.data.map((m) => m.id);

      // Add to album
      await galleryAPI.addImages(params.id, { media_ids: mediaIds });
      toast.success('Thêm ảnh thành công');
      fetchImages();
      fetchAlbum();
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

  const openEditModal = (image) => {
    setEditForm({
      alt_text: image.alt_text || '',
      caption: image.caption || '',
    });
    setEditModal({ open: true, image });
  };

  const handleUpdateImage = async (e) => {
    e.preventDefault();
    if (!editModal.image) return;

    try {
      await galleryAPI.updateImage(params.id, editModal.image.id, editForm);
      toast.success('Cập nhật thành công');
      setEditModal({ open: false, image: null });
      fetchImages();
    } catch (error) {
      toast.error('Có lỗi xảy ra');
    }
  };

  const handleDelete = async () => {
    if (!deleteModal.image) return;
    try {
      await galleryAPI.deleteImage(params.id, deleteModal.image.id);
      toast.success('Xóa ảnh thành công');
      setDeleteModal({ open: false, image: null });
      fetchImages();
      fetchAlbum();
    } catch (error) {
      toast.error('Không thể xóa ảnh');
    }
  };

  if (!album) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link href="/admin/gallery" className="p-2 rounded-lg hover:bg-gray-100">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{album.title}</h1>
            <p className="text-gray-500">{images.length} ảnh</p>
          </div>
        </div>
        <div>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*"
            onChange={handleUpload}
            className="hidden"
          />
          <Button onClick={() => fileInputRef.current?.click()} loading={uploading}>
            <Upload className="w-4 h-4" />
            Thêm ảnh
          </Button>
        </div>
      </div>

      {/* Images Grid */}
      <Card>
        <CardBody>
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-600"></div>
            </div>
          ) : images.length === 0 ? (
            <div className="text-center py-12">
              <ImageIcon className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">Chưa có ảnh nào trong album</p>
              <Button
                className="mt-4"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="w-4 h-4" />
                Thêm ảnh đầu tiên
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {images.map((image) => (
                <div
                  key={image.id}
                  className="group relative aspect-square rounded-lg overflow-hidden border border-gray-200"
                >
                  <img
                    src={`${API_URL}${image.media?.thumbnails?.medium || image.media?.url}`}
                    alt={image.alt_text || ''}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <button
                      onClick={() => openEditModal(image)}
                      className="p-2 bg-white rounded-lg hover:bg-gray-100"
                    >
                      <GripVertical className="w-4 h-4 text-gray-700" />
                    </button>
                    <button
                      onClick={() => setDeleteModal({ open: true, image })}
                      className="p-2 bg-white rounded-lg hover:bg-red-50"
                    >
                      <Trash2 className="w-4 h-4 text-red-500" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardBody>
      </Card>

      {/* Edit Modal */}
      <Modal
        isOpen={editModal.open}
        onClose={() => setEditModal({ open: false, image: null })}
        title="Chỉnh sửa ảnh"
      >
        <form onSubmit={handleUpdateImage} className="p-6 space-y-4">
          {editModal.image && (
            <img
              src={`${API_URL}${editModal.image.media?.thumbnails?.medium || editModal.image.media?.url}`}
              alt=""
              className="w-full max-h-48 object-contain rounded-lg"
            />
          )}
          <Input
            label="Alt text"
            value={editForm.alt_text}
            onChange={(e) => setEditForm({ ...editForm, alt_text: e.target.value })}
            placeholder="Mô tả ảnh cho SEO"
          />
          <Input
            label="Caption"
            value={editForm.caption}
            onChange={(e) => setEditForm({ ...editForm, caption: e.target.value })}
            placeholder="Chú thích ảnh"
          />
          <div className="flex justify-end gap-3 pt-4">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setEditModal({ open: false, image: null })}
            >
              Hủy
            </Button>
            <Button type="submit">Lưu</Button>
          </div>
        </form>
      </Modal>

      {/* Delete Modal */}
      <Modal
        isOpen={deleteModal.open}
        onClose={() => setDeleteModal({ open: false, image: null })}
        title="Xác nhận xóa"
        size="sm"
      >
        <div className="p-6">
          <p className="text-gray-600">
            Bạn có chắc chắn muốn xóa ảnh này khỏi album?
          </p>
          <div className="flex justify-end gap-3 mt-6">
            <Button
              variant="secondary"
              onClick={() => setDeleteModal({ open: false, image: null })}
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
