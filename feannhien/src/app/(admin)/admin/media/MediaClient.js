'use client';

import { useState, useEffect, useRef } from 'react';
import Card, { CardBody } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import Pagination from '@/components/ui/Pagination';
import { Upload, Trash2, Image as ImageIcon, File, Copy, Check } from 'lucide-react';
import { mediaAPI } from '@/lib/api';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

export default function MediaClient({ initialMedia = [], initialPagination = {} }) {
  const [media, setMedia] = useState(initialMedia);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [pagination, setPagination] = useState(initialPagination.page ? initialPagination : { page: 1, total: 0, totalPages: 1 });
  const [selectedMedia, setSelectedMedia] = useState(null);
  const [deleteModal, setDeleteModal] = useState({ open: false, media: null });
  const [copied, setCopied] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    fetchMedia();
  }, [pagination.page]);

  const fetchMedia = async () => {
    try {
      setLoading(true);
      const response = await mediaAPI.getList({ page: pagination.page, limit: 20 });
      // Backend structure: { success: true, data: { data: [...], meta: {...} } }
      const mediaData = response.data?.data?.data || response.data?.data || [];
      const metaData = response.data?.data?.meta || response.data?.meta || { page: 1, total: 0, totalPages: 1 };
      setMedia(mediaData);
      setPagination(metaData);
    } catch (error) {
      toast.error('Không thể tải thư viện media');
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    try {
      const formData = new FormData();
      if (files.length === 1) {
        formData.append('file', files[0]);
        await mediaAPI.upload(formData);
      } else {
        for (let i = 0; i < files.length; i++) {
          formData.append('files', files[i]);
        }
        await mediaAPI.uploadMultiple(formData);
      }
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

  const handleDelete = async () => {
    if (!deleteModal.media) return;
    try {
      await mediaAPI.delete(deleteModal.media.id);
      toast.success('Xóa thành công');
      setDeleteModal({ open: false, media: null });
      setSelectedMedia(null);
      fetchMedia();
    } catch (error) {
      toast.error('Không thể xóa file');
    }
  };

  const copyUrl = (url) => {
    navigator.clipboard.writeText(`${API_URL}${url}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast.success('Đã copy URL');
  };

  const isImage = (mimeType) => mimeType?.startsWith('image/');

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Thư viện Media</h1>
          <p className="text-gray-500">Quản lý hình ảnh và tài liệu</p>
        </div>
        <div>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*,.pdf,.doc,.docx"
            onChange={handleUpload}
            className="hidden"
          />
          <Button onClick={() => fileInputRef.current?.click()} loading={uploading}>
            <Upload className="w-4 h-4" />
            Upload
          </Button>
        </div>
      </div>

      <div className="grid lg:grid-cols-4 gap-6">
        {/* Media Grid */}
        <div className="lg:col-span-3">
          <Card>
            <CardBody>
              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-600"></div>
                </div>
              ) : media.length === 0 ? (
                <div className="text-center py-12">
                  <ImageIcon className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">Chưa có file nào</p>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    {media.map((item) => (
                      <div
                        key={item.id}
                        onClick={() => setSelectedMedia(item)}
                        className={`
                          relative aspect-square rounded-lg overflow-hidden cursor-pointer
                          border-2 transition-all
                          ${selectedMedia?.id === item.id ? 'border-blue-500 ring-2 ring-blue-200' : 'border-gray-200 hover:border-gray-300'}
                        `}
                      >
                        {isImage(item.mime_type) ? (
                          <img
                            src={`${API_URL}${item.thumbnails?.medium || item.url}`}
                            alt={item.alt_text || item.original_name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center bg-gray-100">
                            <File className="w-8 h-8 text-gray-400" />
                            <p className="text-xs text-gray-500 mt-2 px-2 truncate w-full text-center">
                              {item.original_name}
                            </p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                  
                  {pagination.totalPages > 1 && (
                    <div className="mt-6 flex justify-center">
                      <Pagination
                        currentPage={pagination.page}
                        totalPages={pagination.totalPages}
                        onPageChange={(page) => setPagination((p) => ({ ...p, page }))}
                      />
                    </div>
                  )}
                </>
              )}
            </CardBody>
          </Card>
        </div>

        {/* Details Panel */}
        <div className="lg:col-span-1">
          <Card className="sticky top-6">
            <CardBody>
              {selectedMedia ? (
                <div className="space-y-4">
                  {isImage(selectedMedia.mime_type) ? (
                    <img
                      src={`${API_URL}${selectedMedia.url}`}
                      alt={selectedMedia.alt_text || selectedMedia.original_name}
                      className="w-full rounded-lg"
                    />
                  ) : (
                    <div className="aspect-square flex items-center justify-center bg-gray-100 rounded-lg">
                      <File className="w-16 h-16 text-gray-400" />
                    </div>
                  )}
                  
                  <div className="space-y-2">
                    <p className="font-medium text-gray-900 break-all">
                      {selectedMedia.original_name}
                    </p>
                    <p className="text-sm text-gray-500">
                      {formatFileSize(selectedMedia.file_size)}
                    </p>
                    {selectedMedia.width && selectedMedia.height && (
                      <p className="text-sm text-gray-500">
                        {selectedMedia.width} x {selectedMedia.height}
                      </p>
                    )}
                    <p className="text-sm text-gray-500">
                      {selectedMedia.created_at || selectedMedia.createdAt
                        ? format(new Date(selectedMedia.created_at || selectedMedia.createdAt), 'dd/MM/yyyy HH:mm')
                        : 'Không rõ ngày tạo'}
                    </p>
                  </div>

                  <div className="space-y-2 pt-4 border-t">
                    <Button
                      variant="outline"
                      className="w-full"
                      onClick={() => copyUrl(selectedMedia.url)}
                    >
                      {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      Copy URL
                    </Button>
                    <Button
                      variant="danger"
                      className="w-full"
                      onClick={() => setDeleteModal({ open: true, media: selectedMedia })}
                    >
                      <Trash2 className="w-4 h-4" />
                      Xóa
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <ImageIcon className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">Chọn một file để xem chi tiết</p>
                </div>
              )}
            </CardBody>
          </Card>
        </div>
      </div>

      {/* Delete Modal */}
      <Modal
        isOpen={deleteModal.open}
        onClose={() => setDeleteModal({ open: false, media: null })}
        title="Xác nhận xóa"
        size="sm"
      >
        <div className="p-6">
          <p className="text-gray-600">
            Bạn có chắc chắn muốn xóa file{' '}
            <strong>{deleteModal.media?.original_name}</strong>?
          </p>
          <div className="flex justify-end gap-3 mt-6">
            <Button
              variant="secondary"
              onClick={() => setDeleteModal({ open: false, media: null })}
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
