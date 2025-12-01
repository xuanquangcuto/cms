'use client';

import { useState, useEffect } from 'react';
import Card, { CardBody, CardHeader } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Table, { TableHead, TableBody, TableRow, TableCell } from '@/components/ui/Table';
import Modal from '@/components/ui/Modal';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { newsAPI } from '@/lib/api';
import toast from 'react-hot-toast';

export default function NewsCategoriesClient({ initialCategories = [] }) {
  const [categories, setCategories] = useState(initialCategories);
  const [loading, setLoading] = useState(false);
  const [modal, setModal] = useState({ open: false, mode: 'create', category: null });
  const [form, setForm] = useState({ name: '', slug: '', description: '' });
  const [saving, setSaving] = useState(false);
  const [deleteModal, setDeleteModal] = useState({ open: false, category: null });

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const response = await newsAPI.getCategories();
      setCategories(response.data.data || []);
    } catch (error) {
      toast.error('Không thể tải danh sách danh mục');
    } finally {
      setLoading(false);
    }
  };

  const openCreateModal = () => {
    setForm({ name: '', slug: '', description: '' });
    setModal({ open: true, mode: 'create', category: null });
  };

  const openEditModal = (category) => {
    setForm({
      name: category.name,
      slug: category.slug,
      description: category.description || '',
    });
    setModal({ open: true, mode: 'edit', category });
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
    setForm((prev) => ({
      ...prev,
      name: value,
      slug: modal.mode === 'create' ? generateSlug(value) : prev.slug,
    }));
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
        await newsAPI.createCategory(form);
        toast.success('Tạo danh mục thành công');
      } else {
        await newsAPI.updateCategory(modal.category.id, form);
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
      await newsAPI.deleteCategory(deleteModal.category.id);
      toast.success('Xóa danh mục thành công');
      setDeleteModal({ open: false, category: null });
      fetchCategories();
    } catch (error) {
      toast.error('Không thể xóa danh mục');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Danh mục tin tức</h1>
          <p className="text-gray-500">Quản lý danh mục bài viết</p>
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
                  <TableCell isHeader>Tên danh mục</TableCell>
                  <TableCell isHeader>Slug</TableCell>
                  <TableCell isHeader>Số bài viết</TableCell>
                  <TableCell isHeader className="w-24">Thao tác</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {categories.map((category) => (
                  <TableRow key={category.id}>
                    <TableCell>
                      <p className="font-medium text-gray-900">{category.name}</p>
                    </TableCell>
                    <TableCell>
                      <p className="text-gray-500">{category.slug}</p>
                    </TableCell>
                    <TableCell>
                      <p className="text-gray-600">{category.article_count || 0}</p>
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
      >
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <Input
            label="Tên danh mục"
            value={form.name}
            onChange={(e) => handleNameChange(e.target.value)}
            placeholder="Nhập tên danh mục"
          />
          <Input
            label="Slug"
            value={form.slug}
            onChange={(e) => setForm({ ...form, slug: e.target.value })}
            placeholder="ten-danh-muc"
          />
          <Input
            label="Mô tả"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Mô tả danh mục (không bắt buộc)"
          />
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
