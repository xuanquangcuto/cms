'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Card, { CardBody, CardHeader } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import Modal from '@/components/ui/Modal';
import Pagination from '@/components/ui/Pagination';
import { Plus, Pencil, Trash2, FileText, GripVertical } from 'lucide-react';
import { pagesAPI } from '@/lib/api';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import {
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

// Sortable Page Row Component
function SortablePageRow({ page, onEdit, onDelete }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: page.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <tr
      ref={setNodeRef}
      style={style}
      className={`border-b border-gray-200 hover:bg-gray-50 ${isDragging ? 'z-50' : ''}`}
    >
      <td className="px-6 py-4">
        <div className="flex items-center gap-3">
          <button
            {...attributes}
            {...listeners}
            className="cursor-grab hover:text-gray-600 text-gray-400"
          >
            <GripVertical className="w-4 h-4" />
          </button>
          <p className="font-medium text-gray-900">{page.title}</p>
        </div>
      </td>
      <td className="px-6 py-4">
        <p className="text-gray-500">/{page.slug}</p>
      </td>
      <td className="px-6 py-4">
        <Badge variant={page.is_active ? 'success' : 'default'}>
          {page.is_active ? 'Hoạt động' : 'Ẩn'}
        </Badge>
      </td>
      <td className="px-6 py-4">
        <p className="text-gray-500 text-sm">
          {page.updated_at || page.updatedAt
            ? format(new Date(page.updated_at || page.updatedAt), 'dd/MM/yyyy', { locale: vi })
            : '-'}
        </p>
      </td>
      <td className="px-6 py-4">
        <div className="flex items-center gap-2">
          <Link
            href={`/admin/pages/${page.slug}/edit`}
            className="p-1.5 rounded-lg hover:bg-gray-100"
          >
            <Pencil className="w-4 h-4 text-gray-500" />
          </Link>
          <button
            onClick={() => onDelete(page)}
            className="p-1.5 rounded-lg hover:bg-red-50"
          >
            <Trash2 className="w-4 h-4 text-red-500" />
          </button>
        </div>
      </td>
    </tr>
  );
}

export default function PagesClient({ initialPages = [], initialPagination = {} }) {
  const [pages, setPages] = useState(initialPages);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState(initialPagination);
  const [deleteModal, setDeleteModal] = useState({ open: false, page: null });

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const fetchPages = async () => {
    try {
      setLoading(true);
      const response = await pagesAPI.getList({ page: pagination.page, limit: 10 });
      
      if (response.data.data && response.data.data.pages) {
        setPages(response.data.data.pages || []);
        setPagination(response.data.data.pagination || { page: 1, total: 0, totalPages: 1 });
      } else {
        setPages(response.data.data || []);
        setPagination(response.data.meta || { page: 1, total: 0, totalPages: 1 });
      }
    } catch (error) {
      console.error('Pages fetch error:', error);
      toast.error('Không thể tải danh sách trang');
    } finally {
      setLoading(false);
    }
  };

  const handleDragEnd = async (event) => {
    const { active, over } = event;

    if (active.id !== over.id) {
      const oldIndex = pages.findIndex((p) => p.id === active.id);
      const newIndex = pages.findIndex((p) => p.id === over.id);
      
      const newPages = arrayMove(pages, oldIndex, newIndex);
      setPages(newPages);

      try {
        const orderData = newPages.map((page, index) => ({
          id: page.id,
          sort_order: index,
        }));
        await pagesAPI.reorder(orderData);
        toast.success('Đã cập nhật thứ tự');
      } catch (error) {
        toast.error('Không thể cập nhật thứ tự');
        fetchPages();
      }
    }
  };

  const handleDelete = async () => {
    if (!deleteModal.page) return;
    try {
      await pagesAPI.delete(deleteModal.page.slug);
      toast.success('Xóa trang thành công');
      setDeleteModal({ open: false, page: null });
      fetchPages();
    } catch (error) {
      toast.error('Không thể xóa trang');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Quản lý trang</h1>
          <p className="text-gray-500">Quản lý các trang tĩnh của website</p>
        </div>
        <Link href="/admin/pages/new">
          <Button>
            <Plus className="w-4 h-4" />
            Thêm trang mới
          </Button>
        </Link>
      </div>

      {/* Table */}
      <Card>
        <CardBody className="p-0">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-600"></div>
            </div>
          ) : pages.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">Chưa có trang nào</p>
              <Link href="/admin/pages/new" className="text-blue-600 hover:underline mt-2 inline-block">
                Tạo trang đầu tiên
              </Link>
            </div>
          ) : (
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Tiêu đề
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Đường dẫn
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Trạng thái
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Cập nhật
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase w-24">
                      Thao tác
                    </th>
                  </tr>
                </thead>
                <SortableContext
                  items={pages.map(p => p.id)}
                  strategy={verticalListSortingStrategy}
                >
                  <tbody>
                    {pages.map((page) => (
                      <SortablePageRow
                        key={page.id}
                        page={page}
                        onEdit={() => {}}
                        onDelete={(p) => setDeleteModal({ open: true, page: p })}
                      />
                    ))}
                  </tbody>
                </SortableContext>
              </table>
            </DndContext>
          )}
        </CardBody>

        {pagination.totalPages > 1 && (
          <div className="px-6 py-4 border-t border-gray-200">
            <Pagination
              currentPage={pagination.page}
              totalPages={pagination.totalPages}
              onPageChange={(page) => {
                setPagination((p) => ({ ...p, page }));
                fetchPages();
              }}
            />
          </div>
        )}
      </Card>

      {/* Delete Modal */}
      <Modal
        isOpen={deleteModal.open}
        onClose={() => setDeleteModal({ open: false, page: null })}
        title="Xác nhận xóa"
        size="sm"
      >
        <div className="p-6">
          <p className="text-gray-600">
            Bạn có chắc chắn muốn xóa trang <strong>{deleteModal.page?.title}</strong>?
          </p>
          <div className="flex justify-end gap-3 mt-6">
            <Button
              variant="secondary"
              onClick={() => setDeleteModal({ open: false, page: null })}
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
