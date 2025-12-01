'use client';

import { useState, useEffect } from 'react';
import Card, { CardBody } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Table, { TableHead, TableBody, TableRow, TableCell } from '@/components/ui/Table';
import Modal from '@/components/ui/Modal';
import Badge from '@/components/ui/Badge';
import { Plus, Pencil, Trash2, Tag } from 'lucide-react';
import { newsAPI } from '@/lib/api';
import toast from 'react-hot-toast';

export default function NewsTagsClient({ initialTags = [] }) {
  const [tags, setTags] = useState(initialTags);
  const [loading, setLoading] = useState(false);
  const [modal, setModal] = useState({ open: false, mode: 'create', tag: null });
  const [form, setForm] = useState({ name: '', slug: '' });
  const [saving, setSaving] = useState(false);
  const [deleteModal, setDeleteModal] = useState({ open: false, tag: null });

  const fetchTags = async () => {
    setLoading(true);
    try {
      const response = await newsAPI.getTags();
      setTags(response.data.data || []);
    } catch (error) {
      console.error('Failed to fetch tags:', error);
    } finally {
      setLoading(false);
    }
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

  const openCreateModal = () => {
    setForm({ name: '', slug: '' });
    setModal({ open: true, mode: 'create', tag: null });
  };

  const openEditModal = (tag) => {
    setForm({ name: tag.name, slug: tag.slug });
    setModal({ open: true, mode: 'edit', tag });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error('Vui lòng nhập tên tag');
      return;
    }

    setSaving(true);
    try {
      const data = {
        name: form.name.trim(),
        slug: form.slug || generateSlug(form.name),
      };

      if (modal.mode === 'create') {
        await newsAPI.createTag(data);
        toast.success('Tạo tag thành công');
      } else {
        await newsAPI.updateTag(modal.tag.id, data);
        toast.success('Cập nhật tag thành công');
      }

      setModal({ open: false, mode: 'create', tag: null });
      fetchTags();
    } catch (error) {
      const message = error.response?.data?.message || 'Có lỗi xảy ra';
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setSaving(true);
    try {
      await newsAPI.deleteTag(deleteModal.tag.id);
      toast.success('Xóa tag thành công');
      setDeleteModal({ open: false, tag: null });
      fetchTags();
    } catch (error) {
      const message = error.response?.data?.message || 'Không thể xóa tag';
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  const handleNameChange = (value) => {
    setForm({ ...form, name: value, slug: generateSlug(value) });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Quản lý Tags</h1>
        <Button onClick={openCreateModal}>
          <Plus className="w-4 h-4" />
          Thêm tag
        </Button>
      </div>

      <Card>
        <CardBody>
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-600"></div>
            </div>
          ) : tags.length === 0 ? (
            <div className="text-center py-12">
              <Tag className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">Chưa có tag nào</p>
            </div>
          ) : (
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell isHeader>Tên tag</TableCell>
                  <TableCell isHeader>Slug</TableCell>
                  <TableCell isHeader>Số bài viết</TableCell>
                  <TableCell isHeader>Ngày tạo</TableCell>
                  <TableCell isHeader className="w-24">Thao tác</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {tags.map((tag) => (
                  <TableRow key={tag.id}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary">#{tag.name}</Badge>
                      </div>
                    </TableCell>
                    <TableCell>
                      <code className="text-sm text-gray-600">/{tag.slug}</code>
                    </TableCell>
                    <TableCell>
                      <span className="text-gray-600">{tag.articles?.length || 0}</span>
                    </TableCell>
                    <TableCell>
                      <p className="text-gray-500 text-sm">
                        {tag.created_at ? new Date(tag.created_at).toLocaleDateString('vi-VN') : '-'}
                      </p>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => openEditModal(tag)}
                          className="p-1.5 rounded-lg hover:bg-gray-100"
                        >
                          <Pencil className="w-4 h-4 text-gray-500" />
                        </button>
                        <button
                          onClick={() => setDeleteModal({ open: true, tag })}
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
        onClose={() => setModal({ open: false, mode: 'create', tag: null })}
        title={modal.mode === 'create' ? 'Thêm tag mới' : 'Chỉnh sửa tag'}
      >
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <Input
            label="Tên tag"
            value={form.name}
            onChange={(e) => handleNameChange(e.target.value)}
            placeholder="Nhập tên tag"
            required
          />
          <Input
            label="Slug"
            value={form.slug}
            onChange={(e) => setForm({ ...form, slug: e.target.value })}
            placeholder="duong-dan-url"
            required
          />
          <div className="flex justify-end gap-3 pt-4">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setModal({ open: false, mode: 'create', tag: null })}
            >
              Hủy
            </Button>
            <Button type="submit" loading={saving}>
              {modal.mode === 'create' ? 'Tạo tag' : 'Lưu thay đổi'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Modal */}
      <Modal
        isOpen={deleteModal.open}
        onClose={() => setDeleteModal({ open: false, tag: null })}
        title="Xác nhận xóa"
      >
        <div className="p-6">
          <p className="text-gray-600">
            Bạn có chắc chắn muốn xóa tag <strong>#{deleteModal.tag?.name}</strong>?
          </p>
          <p className="text-sm text-gray-500 mt-2">
            Hành động này không thể hoàn tác.
          </p>
          <div className="flex justify-end gap-3 mt-6">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setDeleteModal({ open: false, tag: null })}
            >
              Hủy
            </Button>
            <Button
              type="button"
              variant="danger"
              onClick={handleDelete}
              loading={saving}
            >
              Xóa tag
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
