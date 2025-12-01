'use client';

import { useState } from 'react';
import Link from 'next/link';
import Card, { CardBody, CardHeader } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Table, { TableHead, TableBody, TableRow, TableCell } from '@/components/ui/Table';
import Badge from '@/components/ui/Badge';
import Pagination from '@/components/ui/Pagination';
import Modal from '@/components/ui/Modal';
import { Plus, Pencil, Trash2, GripVertical, Eye, EyeOff } from 'lucide-react';
import { servicesAPI } from '@/lib/api';
import toast from 'react-hot-toast';

export default function ServicesClient({ initialServices = [], initialPagination = {} }) {
  const [services, setServices] = useState(initialServices);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState(initialPagination);
  const [deleteModal, setDeleteModal] = useState({ open: false, service: null });

  const fetchServices = async () => {
    try {
      setLoading(true);
      const response = await servicesAPI.getList({ page: pagination.page, limit: 10 });
      setServices(response.data.data || []);
      setPagination(response.data.meta || { page: 1, total: 0, totalPages: 1 });
    } catch (error) {
      console.error('Services fetch error:', error);
      toast.error('Không thể tải danh sách dịch vụ');
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = async (id) => {
    try {
      await servicesAPI.toggle(id);
      toast.success('Cập nhật trạng thái thành công');
      fetchServices();
    } catch (error) {
      toast.error('Có lỗi xảy ra');
    }
  };

  const handleDelete = async () => {
    if (!deleteModal.service) return;
    try {
      await servicesAPI.delete(deleteModal.service.id);
      toast.success('Xóa dịch vụ thành công');
      setDeleteModal({ open: false, service: null });
      fetchServices();
    } catch (error) {
      toast.error('Không thể xóa dịch vụ');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dịch vụ</h1>
          <p className="text-gray-500">Quản lý các dịch vụ của công ty</p>
        </div>
        <Link href="/admin/services/new">
          <Button>
            <Plus className="w-4 h-4" />
            Thêm dịch vụ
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
          ) : services.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500">Chưa có dịch vụ nào</p>
            </div>
          ) : (
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell isHeader className="w-12"></TableCell>
                  <TableCell isHeader>Tên dịch vụ</TableCell>
                  <TableCell isHeader>Mô tả ngắn</TableCell>
                  <TableCell isHeader>Trạng thái</TableCell>
                  <TableCell isHeader className="w-32">Thao tác</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {services.map((service) => (
                  <TableRow key={service.id}>
                    <TableCell>
                      <GripVertical className="w-4 h-4 text-gray-400 cursor-move" />
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium text-gray-900">{service.title}</p>
                        <p className="text-xs text-gray-400">/{service.slug}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <p className="text-gray-600 line-clamp-2">{service.short_description}</p>
                    </TableCell>
                    <TableCell>
                      <Badge variant={service.is_active ? 'success' : 'default'}>
                        {service.is_active ? 'Hiển thị' : 'Ẩn'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleToggle(service.id)}
                          className="p-1.5 rounded-lg hover:bg-gray-100"
                          title={service.is_active ? 'Ẩn' : 'Hiển thị'}
                        >
                          {service.is_active ? (
                            <EyeOff className="w-4 h-4 text-gray-500" />
                          ) : (
                            <Eye className="w-4 h-4 text-gray-500" />
                          )}
                        </button>
                        <Link
                          href={`/admin/services/${service.id}`}
                          className="p-1.5 rounded-lg hover:bg-gray-100"
                        >
                          <Pencil className="w-4 h-4 text-gray-500" />
                        </Link>
                        <button
                          onClick={() => setDeleteModal({ open: true, service })}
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
              onPageChange={(page) => {
                setPagination((p) => ({ ...p, page }));
                fetchServices();
              }}
            />
          </div>
        )}
      </Card>

      {/* Delete Modal */}
      <Modal
        isOpen={deleteModal.open}
        onClose={() => setDeleteModal({ open: false, service: null })}
        title="Xác nhận xóa"
        size="sm"
      >
        <div className="p-6">
          <p className="text-gray-600">
            Bạn có chắc chắn muốn xóa dịch vụ{' '}
            <strong>{deleteModal.service?.title}</strong>?
          </p>
          <div className="flex justify-end gap-3 mt-6">
            <Button
              variant="secondary"
              onClick={() => setDeleteModal({ open: false, service: null })}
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
