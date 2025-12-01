'use client';

import { useState, useEffect } from 'react';
import Card, { CardBody } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Textarea from '@/components/ui/Textarea';
import Select from '@/components/ui/Select';
import Table, { TableHead, TableBody, TableRow, TableCell } from '@/components/ui/Table';
import Badge from '@/components/ui/Badge';
import Modal from '@/components/ui/Modal';
import Pagination from '@/components/ui/Pagination';
import { Plus, Pencil, Trash2, Eye, EyeOff } from 'lucide-react';
import { faqAPI } from '@/lib/api';
import toast from 'react-hot-toast';

export default function FaqItemsClient({ initialItems = [] }) {
  const [items, setItems] = useState(initialItems);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({ page: 1, total: 0, totalPages: 1 });
  const [categories, setCategories] = useState([]);
  const [modal, setModal] = useState({ open: false, mode: 'create', item: null });
  const [form, setForm] = useState({
    question: '',
    answer: '',
    category_id: '',
    is_active: true,
  });
  const [saving, setSaving] = useState(false);
  const [deleteModal, setDeleteModal] = useState({ open: false, item: null });

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchItems();
  }, [pagination.page]);

  const fetchCategories = async () => {
    try {
      const response = await faqAPI.getCategories();
      setCategories(response.data.data || []);
    } catch (error) {
      console.error('Failed to fetch categories:', error);
    }
  };

  const fetchItems = async () => {
    try {
      setLoading(true);
      const response = await faqAPI.getItems({ page: pagination.page, limit: 10 });
      setItems(response.data.data || []);
      setPagination(response.data.meta || { page: 1, total: 0, totalPages: 1 });
    } catch (error) {
      toast.error('Không thể tải danh sách câu hỏi');
    } finally {
      setLoading(false);
    }
  };

  const openCreateModal = () => {
    setForm({
      question: '',
      answer: '',
      category_id: categories[0]?.id || '',
      is_active: true,
    });
    setModal({ open: true, mode: 'create', item: null });
  };

  const openEditModal = (item) => {
    setForm({
      question: item.question,
      answer: item.answer,
      category_id: item.category_id || '',
      is_active: item.is_active,
    });
    setModal({ open: true, mode: 'edit', item });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.question.trim()) {
      toast.error('Vui lòng nhập câu hỏi');
      return;
    }
    if (!form.answer.trim()) {
      toast.error('Vui lòng nhập câu trả lời');
      return;
    }

    setSaving(true);
    try {
      const data = { ...form };
      if (!data.category_id) delete data.category_id;

      if (modal.mode === 'create') {
        await faqAPI.createItem(data);
        toast.success('Tạo câu hỏi thành công');
      } else {
        await faqAPI.updateItem(modal.item.id, data);
        toast.success('Cập nhật câu hỏi thành công');
      }
      setModal({ open: false, mode: 'create', item: null });
      fetchItems();
    } catch (error) {
      const message = error.response?.data?.message || 'Có lỗi xảy ra';
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (id) => {
    try {
      await faqAPI.toggleItem(id);
      toast.success('Cập nhật trạng thái thành công');
      fetchItems();
    } catch (error) {
      toast.error('Có lỗi xảy ra');
    }
  };

  const handleDelete = async () => {
    if (!deleteModal.item) return;
    try {
      await faqAPI.deleteItem(deleteModal.item.id);
      toast.success('Xóa câu hỏi thành công');
      setDeleteModal({ open: false, item: null });
      fetchItems();
    } catch (error) {
      toast.error('Không thể xóa câu hỏi');
    }
  };

  const categoryOptions = [
    { value: '', label: 'Không có danh mục' },
    ...categories.map((cat) => ({ value: cat.id, label: cat.name })),
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Câu hỏi thường gặp</h1>
          <p className="text-gray-500">Quản lý các câu hỏi FAQ</p>
        </div>
        <Button onClick={openCreateModal}>
          <Plus className="w-4 h-4" />
          Thêm câu hỏi
        </Button>
      </div>

      {/* Table */}
      <Card>
        <CardBody className="p-0">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-600"></div>
            </div>
          ) : items.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500">Chưa có câu hỏi nào</p>
            </div>
          ) : (
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell isHeader>Câu hỏi</TableCell>
                  <TableCell isHeader>Danh mục</TableCell>
                  <TableCell isHeader>Trạng thái</TableCell>
                  <TableCell isHeader className="w-32">Thao tác</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {items.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>
                      <p className="font-medium text-gray-900 line-clamp-2">{item.question}</p>
                    </TableCell>
                    <TableCell>
                      <p className="text-gray-600">{item.category?.name || '-'}</p>
                    </TableCell>
                    <TableCell>
                      <Badge variant={item.is_active ? 'success' : 'default'}>
                        {item.is_active ? 'Hiển thị' : 'Ẩn'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleToggle(item.id)}
                          className="p-1.5 rounded-lg hover:bg-gray-100"
                        >
                          {item.is_active ? (
                            <EyeOff className="w-4 h-4 text-gray-500" />
                          ) : (
                            <Eye className="w-4 h-4 text-gray-500" />
                          )}
                        </button>
                        <button
                          onClick={() => openEditModal(item)}
                          className="p-1.5 rounded-lg hover:bg-gray-100"
                        >
                          <Pencil className="w-4 h-4 text-gray-500" />
                        </button>
                        <button
                          onClick={() => setDeleteModal({ open: true, item })}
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
        {pagination.totalPages > 1 && (
          <div className="px-6 py-4 border-t border-gray-200">
            <Pagination
              currentPage={pagination.page}
              totalPages={pagination.totalPages}
              onPageChange={(page) => setPagination((p) => ({ ...p, page }))}
            />
          </div>
        )}
      </Card>

      {/* Create/Edit Modal */}
      <Modal
        isOpen={modal.open}
        onClose={() => setModal({ open: false, mode: 'create', item: null })}
        title={modal.mode === 'create' ? 'Thêm câu hỏi' : 'Chỉnh sửa câu hỏi'}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <Input
            label="Câu hỏi"
            value={form.question}
            onChange={(e) => setForm({ ...form, question: e.target.value })}
            placeholder="Nhập câu hỏi"
          />
          <Textarea
            label="Câu trả lời"
            value={form.answer}
            onChange={(e) => setForm({ ...form, answer: e.target.value })}
            rows={5}
            placeholder="Nhập câu trả lời"
          />
          <Select
            label="Danh mục"
            options={categoryOptions}
            value={form.category_id}
            onChange={(e) => setForm({ ...form, category_id: e.target.value })}
          />
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="is_active"
              checked={form.is_active}
              onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
              className="w-4 h-4 rounded border-gray-300"
            />
            <label htmlFor="is_active" className="text-sm text-gray-700">
              Hiển thị câu hỏi
            </label>
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setModal({ open: false, mode: 'create', item: null })}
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
        onClose={() => setDeleteModal({ open: false, item: null })}
        title="Xác nhận xóa"
        size="sm"
      >
        <div className="p-6">
          <p className="text-gray-600">
            Bạn có chắc chắn muốn xóa câu hỏi này?
          </p>
          <div className="flex justify-end gap-3 mt-6">
            <Button
              variant="secondary"
              onClick={() => setDeleteModal({ open: false, item: null })}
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
