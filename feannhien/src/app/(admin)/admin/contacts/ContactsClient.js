'use client';

import { useState, useEffect } from 'react';
import Card, { CardBody } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Select from '@/components/ui/Select';
import Table, { TableHead, TableBody, TableRow, TableCell } from '@/components/ui/Table';
import Badge from '@/components/ui/Badge';
import Pagination from '@/components/ui/Pagination';
import Modal from '@/components/ui/Modal';
import Textarea from '@/components/ui/Textarea';
import { Eye, Trash2 } from 'lucide-react';
import { contactsAPI } from '@/lib/api';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';

const statusOptions = [
  { value: '', label: 'Tất cả trạng thái' },
  { value: 'new', label: 'Mới' },
  { value: 'read', label: 'Đã xem' },
  { value: 'replied', label: 'Đã trả lời' },
  { value: 'closed', label: 'Đã đóng' },
];

const statusVariants = {
  new: 'primary',
  read: 'warning',
  replied: 'success',
  closed: 'default',
};

const statusLabels = {
  new: 'Mới',
  read: 'Đã xem',
  replied: 'Đã trả lời',
  closed: 'Đã đóng',
};

export default function ContactsClient({ initialContacts = [], initialPagination = {} }) {
  const [contacts, setContacts] = useState(initialContacts);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState(initialPagination.page ? initialPagination : { page: 1, total: 0, totalPages: 1 });
  const [statusFilter, setStatusFilter] = useState('');
  const [viewModal, setViewModal] = useState({ open: false, contact: null });
  const [deleteModal, setDeleteModal] = useState({ open: false, contact: null });
  const [notes, setNotes] = useState('');
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    fetchContacts();
  }, [pagination.page, statusFilter]);

  const fetchContacts = async () => {
    try {
      setLoading(true);
      const response = await contactsAPI.getList({
        page: pagination.page,
        limit: 10,
        status: statusFilter,
      });
      setContacts(response.data.data || []);
      setPagination(response.data.meta || { page: 1, total: 0, totalPages: 1 });
    } catch (error) {
      toast.error('Không thể tải danh sách liên hệ');
    } finally {
      setLoading(false);
    }
  };

  const handleView = async (contact) => {
    setViewModal({ open: true, contact });
    setNotes(contact.notes || '');
    
    // Mark as read if new
    if (contact.status === 'new') {
      try {
        await contactsAPI.updateStatus(contact.id, 'read', '');
        fetchContacts();
      } catch (error) {
        console.error('Failed to update status:', error);
      }
    }
  };

  const handleUpdateStatus = async (status) => {
    if (!viewModal.contact) return;
    
    setUpdating(true);
    try {
      await contactsAPI.updateStatus(viewModal.contact.id, status, notes);
      toast.success('Cập nhật trạng thái thành công');
      setViewModal({ open: false, contact: null });
      fetchContacts();
    } catch (error) {
      toast.error('Có lỗi xảy ra');
    } finally {
      setUpdating(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteModal.contact) return;
    try {
      await contactsAPI.delete(deleteModal.contact.id);
      toast.success('Xóa liên hệ thành công');
      setDeleteModal({ open: false, contact: null });
      fetchContacts();
    } catch (error) {
      toast.error('Không thể xóa liên hệ');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Liên hệ</h1>
          <p className="text-gray-500">Quản lý các yêu cầu liên hệ từ khách hàng</p>
        </div>
        <Select
          options={statusOptions}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="w-full sm:w-48"
        />
      </div>

      {/* Table */}
      <Card>
        <CardBody className="p-0">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-600"></div>
            </div>
          ) : contacts.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500">Chưa có liên hệ nào</p>
            </div>
          ) : (
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell isHeader>Họ tên</TableCell>
                  <TableCell isHeader>Email</TableCell>
                  <TableCell isHeader>Điện thoại</TableCell>
                  <TableCell isHeader>Chủ đề</TableCell>
                  <TableCell isHeader>Trạng thái</TableCell>
                  <TableCell isHeader>Ngày gửi</TableCell>
                  <TableCell isHeader className="w-24">Thao tác</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {contacts.map((contact) => (
                  <TableRow key={contact.id}>
                    <TableCell>
                      <p className={`font-medium ${contact.status === 'new' ? 'text-blue-600' : 'text-gray-900'}`}>
                        {contact.full_name}
                      </p>
                    </TableCell>
                    <TableCell>
                      <p className="text-gray-600">{contact.email}</p>
                    </TableCell>
                    <TableCell>
                      <p className="text-gray-600">{contact.phone || '-'}</p>
                    </TableCell>
                    <TableCell>
                      <p className="text-gray-600 line-clamp-1">{contact.subject}</p>
                    </TableCell>
                    <TableCell>
                      <Badge variant={statusVariants[contact.status]}>
                        {statusLabels[contact.status]}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <p className="text-gray-500 text-sm">
                        {format(new Date(contact.created_at), 'dd/MM/yyyy HH:mm', { locale: vi })}
                      </p>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleView(contact)}
                          className="p-1.5 rounded-lg hover:bg-gray-100"
                        >
                          <Eye className="w-4 h-4 text-gray-500" />
                        </button>
                        <button
                          onClick={() => setDeleteModal({ open: true, contact })}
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

      {/* View Modal */}
      <Modal
        isOpen={viewModal.open}
        onClose={() => setViewModal({ open: false, contact: null })}
        title="Chi tiết liên hệ"
        size="lg"
      >
        {viewModal.contact && (
          <div className="p-6 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-500">Họ tên</p>
                <p className="font-medium">{viewModal.contact.full_name}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Email</p>
                <p className="font-medium">{viewModal.contact.email}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Điện thoại</p>
                <p className="font-medium">{viewModal.contact.phone || '-'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Ngày gửi</p>
                <p className="font-medium">
                  {format(new Date(viewModal.contact.created_at), 'dd/MM/yyyy HH:mm', { locale: vi })}
                </p>
              </div>
            </div>
            
            <div>
              <p className="text-sm text-gray-500">Chủ đề</p>
              <p className="font-medium">{viewModal.contact.subject}</p>
            </div>
            
            <div>
              <p className="text-sm text-gray-500">Nội dung</p>
              <p className="mt-1 p-3 bg-gray-50 rounded-lg whitespace-pre-wrap">
                {viewModal.contact.message}
              </p>
            </div>
            
            <Textarea
              label="Ghi chú"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              placeholder="Thêm ghi chú..."
            />
            
            <div className="flex justify-end gap-3 pt-4">
              <Button
                variant="secondary"
                onClick={() => setViewModal({ open: false, contact: null })}
              >
                Đóng
              </Button>
              <Button
                variant="success"
                onClick={() => handleUpdateStatus('replied')}
                loading={updating}
              >
                Đánh dấu đã trả lời
              </Button>
              <Button
                onClick={() => handleUpdateStatus('closed')}
                loading={updating}
              >
                Đóng liên hệ
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Delete Modal */}
      <Modal
        isOpen={deleteModal.open}
        onClose={() => setDeleteModal({ open: false, contact: null })}
        title="Xác nhận xóa"
        size="sm"
      >
        <div className="p-6">
          <p className="text-gray-600">
            Bạn có chắc chắn muốn xóa liên hệ từ{' '}
            <strong>{deleteModal.contact?.full_name}</strong>?
          </p>
          <div className="flex justify-end gap-3 mt-6">
            <Button
              variant="secondary"
              onClick={() => setDeleteModal({ open: false, contact: null })}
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
