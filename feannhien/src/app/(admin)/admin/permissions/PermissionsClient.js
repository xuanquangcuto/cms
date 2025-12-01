'use client';

import { useState, useEffect } from 'react';
import Card, { CardBody, CardHeader } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Textarea from '@/components/ui/Textarea';
import Select from '@/components/ui/Select';
import Table, { TableHead, TableBody, TableRow, TableCell } from '@/components/ui/Table';
import Modal from '@/components/ui/Modal';
import Badge from '@/components/ui/Badge';
import { Plus, Pencil, Trash2, Key, Settings } from 'lucide-react';
import { permissionsAPI } from '@/lib/api';
import toast from 'react-hot-toast';

const moduleOptions = [
  { value: 'users', label: 'Người dùng' },
  { value: 'roles', label: 'Vai trò' },
  { value: 'news', label: 'Tin tức' },
  { value: 'products', label: 'Sản phẩm' },
  { value: 'media', label: 'Media' },
  { value: 'settings', label: 'Cài đặt' },
  { value: 'pages', label: 'Trang' },
  { value: 'services', label: 'Dịch vụ' },
  { value: 'gallery', label: 'Thư viện' },
  { value: 'faq', label: 'FAQ' },
  { value: 'contacts', label: 'Liên hệ' },
];

const actionOptions = [
  { value: 'create', label: 'Tạo' },
  { value: 'read', label: 'Xem' },
  { value: 'update', label: 'Sửa' },
  { value: 'delete', label: 'Xóa' },
  { value: 'manage', label: 'Quản lý' },
  { value: 'publish', label: 'Xuất bản' },
  { value: 'upload', label: 'Upload' },
];

export default function PermissionsClient() {
  const [permissions, setPermissions] = useState({});
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState({ open: false, mode: 'create', permission: null });
  const [form, setForm] = useState({
    name: '',
    display_name: '',
    description: '',
    module: '',
    action: '',
  });
  const [saving, setSaving] = useState(false);
  const [deleteModal, setDeleteModal] = useState({ open: false, permission: null });

  useEffect(() => {
    fetchPermissions();
  }, []);

  const fetchPermissions = async () => {
    setLoading(true);
    try {
      const response = await permissionsAPI.getList({ grouped: true });
      setPermissions(response.data.data || {});
    } catch (error) {
      console.error('Failed to fetch permissions:', error);
    } finally {
      setLoading(false);
    }
  };

  const openCreateModal = () => {
    setForm({
      name: '',
      display_name: '',
      description: '',
      module: '',
      action: '',
    });
    setModal({ open: true, mode: 'create', permission: null });
  };

  const openEditModal = (permission) => {
    setForm({
      name: permission.name,
      display_name: permission.display_name,
      description: permission.description || '',
      module: permission.module,
      action: permission.action,
    });
    setModal({ open: true, mode: 'edit', permission });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.display_name.trim() || !form.module || !form.action) {
      toast.error('Vui lòng điền đầy đủ thông tin');
      return;
    }

    setSaving(true);
    try {
      const data = {
        name: form.name.trim(),
        display_name: form.display_name.trim(),
        description: form.description.trim(),
        module: form.module,
        action: form.action,
      };

      if (modal.mode === 'create') {
        await permissionsAPI.create(data);
        toast.success('Tạo quyền thành công');
      } else {
        await permissionsAPI.update(modal.permission.id, data);
        toast.success('Cập nhật quyền thành công');
      }

      setModal({ open: false, mode: 'create', permission: null });
      fetchPermissions();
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
      await permissionsAPI.delete(deleteModal.permission.id);
      toast.success('Xóa quyền thành công');
      setDeleteModal({ open: false, permission: null });
      fetchPermissions();
    } catch (error) {
      const message = error.response?.data?.message || 'Không thể xóa quyền';
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  const seedPermissions = async () => {
    try {
      await permissionsAPI.seed();
      toast.success('Tạo quyền mặc định thành công');
      fetchPermissions();
    } catch (error) {
      toast.error('Không thể tạo quyền mặc định');
    }
  };

  const generatePermissionName = () => {
    if (form.module && form.action) {
      setForm(prev => ({
        ...prev,
        name: `${prev.module}.${prev.action}`
      }));
    }
  };

  useEffect(() => {
    generatePermissionName();
  }, [form.module, form.action]);

  const getActionBadge = (action) => {
    const variants = {
      create: 'success',
      read: 'secondary',
      update: 'warning',
      delete: 'danger',
      manage: 'primary',
      publish: 'info',
      upload: 'secondary',
    };
    return <Badge variant={variants[action] || 'secondary'}>{action}</Badge>;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Quản lý Quyền hạn</h1>
          <p className="text-gray-600">Quản lý các quyền hạn trong hệ thống</p>
        </div>
        <div className="flex gap-3">
          <Button variant="secondary" onClick={seedPermissions}>
            <Settings className="w-4 h-4" />
            Tạo quyền mặc định
          </Button>
          <Button onClick={openCreateModal}>
            <Plus className="w-4 h-4" />
            Thêm quyền
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-600"></div>
        </div>
      ) : Object.keys(permissions).length === 0 ? (
        <Card>
          <CardBody>
            <div className="text-center py-12">
              <Key className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">Chưa có quyền nào</p>
              <Button className="mt-4" onClick={seedPermissions}>
                Tạo quyền mặc định
              </Button>
            </div>
          </CardBody>
        </Card>
      ) : (
        <div className="space-y-6">
          {Object.keys(permissions).map((module) => (
            <Card key={module}>
              <CardHeader>
                <h2 className="font-semibold capitalize">
                  {moduleOptions.find(m => m.value === module)?.label || module}
                  <span className="ml-2 text-sm text-gray-500">
                    ({permissions[module].length} quyền)
                  </span>
                </h2>
              </CardHeader>
              <CardBody>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell isHeader>Tên quyền</TableCell>
                      <TableCell isHeader>Mô tả</TableCell>
                      <TableCell isHeader>Hành động</TableCell>
                      <TableCell isHeader>Trạng thái</TableCell>
                      <TableCell isHeader className="w-24">Thao tác</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {permissions[module].map((permission) => (
                      <TableRow key={permission.id}>
                        <TableCell>
                          <div>
                            <p className="font-medium">{permission.display_name}</p>
                            <code className="text-xs text-gray-500">{permission.name}</code>
                          </div>
                        </TableCell>
                        <TableCell>
                          <p className="text-gray-600 text-sm">{permission.description || '-'}</p>
                        </TableCell>
                        <TableCell>
                          {getActionBadge(permission.action)}
                        </TableCell>
                        <TableCell>
                          <Badge variant={permission.is_active ? 'success' : 'danger'}>
                            {permission.is_active ? 'Hoạt động' : 'Tạm dừng'}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => openEditModal(permission)}
                              className="p-1.5 rounded-lg hover:bg-gray-100"
                            >
                              <Pencil className="w-4 h-4 text-gray-500" />
                            </button>
                            <button
                              onClick={() => setDeleteModal({ open: true, permission })}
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
              </CardBody>
            </Card>
          ))}
        </div>
      )}

      {/* Create/Edit Modal */}
      <Modal
        isOpen={modal.open}
        onClose={() => setModal({ open: false, mode: 'create', permission: null })}
        title={modal.mode === 'create' ? 'Thêm quyền mới' : 'Chỉnh sửa quyền'}
      >
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Module"
              value={form.module}
              onChange={(e) => setForm({ ...form, module: e.target.value })}
              options={moduleOptions}
              placeholder="Chọn module"
              required
            />
            <Select
              label="Hành động"
              value={form.action}
              onChange={(e) => setForm({ ...form, action: e.target.value })}
              options={actionOptions}
              placeholder="Chọn hành động"
              required
            />
          </div>

          <Input
            label="Tên quyền"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="users.create, news.update, ..."
            required
          />

          <Input
            label="Tên hiển thị"
            value={form.display_name}
            onChange={(e) => setForm({ ...form, display_name: e.target.value })}
            placeholder="Tạo người dùng, Cập nhật tin tức, ..."
            required
          />

          <Textarea
            label="Mô tả"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            rows={2}
            placeholder="Mô tả chi tiết về quyền này..."
          />

          <div className="flex justify-end gap-3 pt-4">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setModal({ open: false, mode: 'create', permission: null })}
            >
              Hủy
            </Button>
            <Button type="submit" loading={saving}>
              {modal.mode === 'create' ? 'Tạo quyền' : 'Lưu thay đổi'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Modal */}
      <Modal
        isOpen={deleteModal.open}
        onClose={() => setDeleteModal({ open: false, permission: null })}
        title="Xác nhận xóa"
      >
        <div className="p-6">
          <p className="text-gray-600">
            Bạn có chắc chắn muốn xóa quyền <strong>{deleteModal.permission?.display_name}</strong>?
          </p>
          <p className="text-sm text-gray-500 mt-2">
            Hành động này không thể hoàn tác.
          </p>
          <div className="flex justify-end gap-3 mt-6">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setDeleteModal({ open: false, permission: null })}
            >
              Hủy
            </Button>
            <Button
              type="button"
              variant="danger"
              onClick={handleDelete}
              loading={saving}
            >
              Xóa quyền
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
