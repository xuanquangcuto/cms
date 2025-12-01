'use client';

import { useState, useEffect } from 'react';
import Card, { CardBody } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Table, { TableHead, TableBody, TableRow, TableCell } from '@/components/ui/Table';
import Badge from '@/components/ui/Badge';
import Modal from '@/components/ui/Modal';
import { Plus, Pencil, Trash2, UserCircle } from 'lucide-react';
import { usersAPI, rolesAPI } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';

// Legacy role mapping for backward compatibility
const legacyRoleLabels = {
  super_admin: 'Super Admin',
  admin: 'Admin',
  editor: 'Editor',
};

const roleVariants = {
  super_admin: 'danger',
  admin: 'primary',
  editor: 'default',
  moderator: 'warning',
};

export default function UsersClient({ initialUsers = [] }) {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState(initialUsers);
  const [loading, setLoading] = useState(false);
  const [modal, setModal] = useState({ open: false, mode: 'create', user: null });
  const [form, setForm] = useState({
    email: '',
    password: '',
    full_name: '',
    role_id: '',
    is_active: true,
  });
  const [saving, setSaving] = useState(false);
  const [deleteModal, setDeleteModal] = useState({ open: false, user: null });
  const [errors, setErrors] = useState({});
  const [roles, setRoles] = useState([]);

  useEffect(() => {
    fetchUsers();
    fetchRoles();
  }, []);

  const fetchRoles = async () => {
    try {
      const response = await rolesAPI.getList();
      const rolesList = response.data.data || [];
      setRoles(rolesList);
    } catch (error) {
      console.error('Failed to fetch roles:', error);
    }
  };

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await usersAPI.getList();
      // Backend structure: { success: true, data: [...], meta: {...} }
      setUsers(response.data.data || []);
    } catch (error) {
      console.error('Users fetch error:', error);
      toast.error('Không thể tải danh sách người dùng');
    } finally {
      setLoading(false);
    }
  };

  const openCreateModal = () => {
    // Get default role (admin)
    const defaultRole = roles.find(r => r.name === 'admin');
    setForm({
      email: '',
      password: '',
      full_name: '',
      role_id: defaultRole?.id || null,
      is_active: true,
    });
    setErrors({});
    setModal({ open: true, mode: 'create', user: null });
  };

  const openEditModal = (user) => {
    setForm({
      email: user.email,
      password: '',
      full_name: user.full_name,
      role_id: user.role_id || null,
      is_active: user.is_active,
    });
    setErrors({});
    setModal({ open: true, mode: 'edit', user });
  };

  const validate = () => {
    const newErrors = {};
    if (!form.email.trim()) newErrors.email = 'Vui lòng nhập email';
    else if (!/\S+@\S+\.\S+/.test(form.email)) newErrors.email = 'Email không hợp lệ';
    if (!form.full_name.trim()) newErrors.full_name = 'Vui lòng nhập họ tên';
    if (modal.mode === 'create' && !form.password) newErrors.password = 'Vui lòng nhập mật khẩu';
    else if (form.password && form.password.length < 6) newErrors.password = 'Mật khẩu ít nhất 6 ký tự';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSaving(true);
    try {
      const data = { ...form };
      if (!data.password) delete data.password;
      if (data.role_id === null) delete data.role_id;

      if (modal.mode === 'create') {
        await usersAPI.create(data);
        toast.success('Tạo người dùng thành công');
      } else {
        await usersAPI.update(modal.user.id, data);
        toast.success('Cập nhật người dùng thành công');
      }
      setModal({ open: false, mode: 'create', user: null });
      fetchUsers();
    } catch (error) {
      const message = error.response?.data?.message || 'Có lỗi xảy ra';
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteModal.user) return;
    try {
      await usersAPI.delete(deleteModal.user.id);
      toast.success('Xóa người dùng thành công');
      setDeleteModal({ open: false, user: null });
      fetchUsers();
    } catch (error) {
      toast.error('Không thể xóa người dùng');
    }
  };

  const canManageUser = (user) => {
    if (currentUser?.role !== 'super_admin') return false;
    if (user.id === currentUser?.id) return false;
    return true;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Người dùng</h1>
          <p className="text-gray-500">Quản lý tài khoản người dùng hệ thống</p>
        </div>
        {currentUser?.role === 'super_admin' && (
          <Button onClick={openCreateModal}>
            <Plus className="w-4 h-4" />
            Thêm người dùng
          </Button>
        )}
      </div>

      {/* Table */}
      <Card>
        <CardBody className="p-0">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-600"></div>
            </div>
          ) : users.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500">Chưa có người dùng nào</p>
            </div>
          ) : (
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell isHeader>Người dùng</TableCell>
                  <TableCell isHeader>Email</TableCell>
                  <TableCell isHeader>Vai trò</TableCell>
                  <TableCell isHeader>Trạng thái</TableCell>
                  <TableCell isHeader>Đăng nhập lần cuối</TableCell>
                  <TableCell isHeader className="w-24">Thao tác</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {users.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                          {user.avatar ? (
                            <img src={user.avatar} alt="" className="w-10 h-10 rounded-full" />
                          ) : (
                            <UserCircle className="w-6 h-6 text-blue-600" />
                          )}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{user.full_name}</p>
                          {user.id === currentUser?.id && (
                            <p className="text-xs text-blue-600">Bạn</p>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <p className="text-gray-600">{user.email}</p>
                    </TableCell>
                    <TableCell>
                      <Badge variant={roleVariants[user.roleData?.name || user.role] || 'default'}>
                        {user.roleData?.display_name || legacyRoleLabels[user.role] || user.role}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={user.is_active ? 'success' : 'default'}>
                        {user.is_active ? 'Hoạt động' : 'Khóa'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <p className="text-gray-500 text-sm">
                        {user.last_login
                          ? format(new Date(user.last_login), 'dd/MM/yyyy HH:mm', { locale: vi })
                          : '-'}
                      </p>
                    </TableCell>
                    <TableCell>
                      {canManageUser(user) && (
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => openEditModal(user)}
                            className="p-1.5 rounded-lg hover:bg-gray-100"
                          >
                            <Pencil className="w-4 h-4 text-gray-500" />
                          </button>
                          <button
                            onClick={() => setDeleteModal({ open: true, user })}
                            className="p-1.5 rounded-lg hover:bg-red-50"
                          >
                            <Trash2 className="w-4 h-4 text-red-500" />
                          </button>
                        </div>
                      )}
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
        onClose={() => setModal({ open: false, mode: 'create', user: null })}
        title={modal.mode === 'create' ? 'Thêm người dùng' : 'Chỉnh sửa người dùng'}
      >
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <Input
            label="Họ tên"
            value={form.full_name}
            onChange={(e) => setForm({ ...form, full_name: e.target.value })}
            error={errors.full_name}
            placeholder="Nguyễn Văn A"
          />
          <Input
            label="Email"
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            error={errors.email}
            placeholder="email@example.com"
          />
          <Input
            label={modal.mode === 'create' ? 'Mật khẩu' : 'Mật khẩu mới (để trống nếu không đổi)'}
            type="password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            error={errors.password}
            placeholder="••••••••"
          />
          <Select
            label="Vai trò"
            options={roles.map(r => ({ value: r.id.toString(), label: r.display_name }))}
            value={form.role_id?.toString() || ''}
            onChange={(e) => setForm({ ...form, role_id: e.target.value ? parseInt(e.target.value) : null })}
            placeholder="Chọn vai trò"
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
              Tài khoản hoạt động
            </label>
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setModal({ open: false, mode: 'create', user: null })}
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
        onClose={() => setDeleteModal({ open: false, user: null })}
        title="Xác nhận xóa"
        size="sm"
      >
        <div className="p-6">
          <p className="text-gray-600">
            Bạn có chắc chắn muốn xóa người dùng{' '}
            <strong>{deleteModal.user?.full_name}</strong>?
          </p>
          <div className="flex justify-end gap-3 mt-6">
            <Button
              variant="secondary"
              onClick={() => setDeleteModal({ open: false, user: null })}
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
