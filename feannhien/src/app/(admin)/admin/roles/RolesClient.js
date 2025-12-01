'use client';

import { useState, useEffect } from 'react';
import Card, { CardBody, CardHeader } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Textarea from '@/components/ui/Textarea';
import Table, { TableHead, TableBody, TableRow, TableCell } from '@/components/ui/Table';
import Modal from '@/components/ui/Modal';
import Badge from '@/components/ui/Badge';
import { Plus, Pencil, Trash2, Shield, Users, Settings } from 'lucide-react';
import { rolesAPI, permissionsAPI } from '@/lib/api';
import toast from 'react-hot-toast';

export default function RolesClient() {
  const [roles, setRoles] = useState([]);
  const [permissions, setPermissions] = useState({});
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState({ open: false, mode: 'create', role: null });
  const [form, setForm] = useState({ 
    name: '', 
    display_name: '', 
    description: '', 
    permissions: [] 
  });
  const [saving, setSaving] = useState(false);
  const [deleteModal, setDeleteModal] = useState({ open: false, role: null });

  const fetchRoles = async () => {
    setLoading(true);
    try {
      const response = await rolesAPI.getList({ include_permissions: true });
      setRoles(response.data.data || []);
    } catch (error) {
      console.error('Failed to fetch roles:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchPermissions = async () => {
    try {
      const response = await permissionsAPI.getList({ grouped: true });
      setPermissions(response.data.data || {});
    } catch (error) {
      console.error('Failed to fetch permissions:', error);
    }
  };

  useEffect(() => {
    fetchRoles();
    fetchPermissions();
  }, []);

  const openCreateModal = () => {
    setForm({ name: '', display_name: '', description: '', permissions: [] });
    setModal({ open: true, mode: 'create', role: null });
  };

  const openEditModal = (role) => {
    setForm({
      name: role.name,
      display_name: role.display_name,
      description: role.description || '',
      permissions: role.permissions?.map(p => p.id) || [],
    });
    setModal({ open: true, mode: 'edit', role });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.display_name.trim()) {
      toast.error('Vui lòng nhập tên và tên hiển thị');
      return;
    }

    setSaving(true);
    try {
      const data = {
        name: form.name.trim(),
        display_name: form.display_name.trim(),
        description: form.description.trim(),
        permissions: form.permissions,
      };

      if (modal.mode === 'create') {
        await rolesAPI.create(data);
        toast.success('Tạo vai trò thành công');
      } else {
        await rolesAPI.update(modal.role.id, data);
        toast.success('Cập nhật vai trò thành công');
      }

      setModal({ open: false, mode: 'create', role: null });
      fetchRoles();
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
      await rolesAPI.delete(deleteModal.role.id);
      toast.success('Xóa vai trò thành công');
      setDeleteModal({ open: false, role: null });
      fetchRoles();
    } catch (error) {
      const message = error.response?.data?.message || 'Không thể xóa vai trò';
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  const togglePermission = (permissionId) => {
    setForm(prev => ({
      ...prev,
      permissions: prev.permissions.includes(permissionId)
        ? prev.permissions.filter(id => id !== permissionId)
        : [...prev.permissions, permissionId]
    }));
  };

  const toggleModulePermissions = (modulePermissions) => {
    const moduleIds = modulePermissions.map(p => p.id);
    const allSelected = moduleIds.every(id => form.permissions.includes(id));
    
    setForm(prev => ({
      ...prev,
      permissions: allSelected
        ? prev.permissions.filter(id => !moduleIds.includes(id))
        : [...new Set([...prev.permissions, ...moduleIds])]
    }));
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

  const setupRoleSystem = async () => {
    try {
      await permissionsAPI.setupSystem();
      toast.success('Thiết lập hệ thống phân quyền thành công');
      fetchRoles();
      fetchPermissions();
    } catch (error) {
      const message = error.response?.data?.message || error.message || 'Có lỗi xảy ra';
      toast.error(message);
    }
  };

  const getStatusBadge = (role) => {
    if (role.is_system) {
      return <Badge variant="secondary">Hệ thống</Badge>;
    }
    return role.is_active ? 
      <Badge variant="success">Hoạt động</Badge> : 
      <Badge variant="danger">Tạm dừng</Badge>;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Quản lý Vai trò</h1>
          <p className="text-gray-600">Quản lý vai trò và phân quyền người dùng</p>
        </div>
        <div className="flex gap-3">
          <Button variant="secondary" onClick={setupRoleSystem}>
            <Settings className="w-4 h-4" />
            Thiết lập hệ thống
          </Button>
          <Button variant="secondary" onClick={seedPermissions}>
            <Settings className="w-4 h-4" />
            Tạo quyền mặc định
          </Button>
          <Button onClick={openCreateModal}>
            <Plus className="w-4 h-4" />
            Thêm vai trò
          </Button>
        </div>
      </div>

      <Card>
        <CardBody>
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-600"></div>
            </div>
          ) : roles.length === 0 ? (
            <div className="text-center py-12">
              <Shield className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">Chưa có vai trò nào</p>
            </div>
          ) : (
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell isHeader>Tên vai trò</TableCell>
                  <TableCell isHeader>Mô tả</TableCell>
                  <TableCell isHeader>Quyền hạn</TableCell>
                  <TableCell isHeader>Người dùng</TableCell>
                  <TableCell isHeader>Trạng thái</TableCell>
                  <TableCell isHeader className="w-24">Thao tác</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {roles.map((role) => (
                  <TableRow key={role.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium">{role.display_name}</p>
                        <code className="text-xs text-gray-500">{role.name}</code>
                      </div>
                    </TableCell>
                    <TableCell>
                      <p className="text-gray-600 text-sm">{role.description || '-'}</p>
                    </TableCell>
                    <TableCell>
                      <span className="text-blue-600 font-medium">
                        {role.permissions?.length || 0} quyền
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1 text-gray-600">
                        <Users className="w-4 h-4" />
                        <span>{role.users?.length || 0}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      {getStatusBadge(role)}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => openEditModal(role)}
                          className="p-1.5 rounded-lg hover:bg-gray-100"
                        >
                          <Pencil className="w-4 h-4 text-gray-500" />
                        </button>
                        {!role.is_system && (
                          <button
                            onClick={() => setDeleteModal({ open: true, role })}
                            className="p-1.5 rounded-lg hover:bg-red-50"
                          >
                            <Trash2 className="w-4 h-4 text-red-500" />
                          </button>
                        )}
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
        onClose={() => setModal({ open: false, mode: 'create', role: null })}
        title={modal.mode === 'create' ? 'Thêm vai trò mới' : 'Chỉnh sửa vai trò'}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Tên vai trò"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="admin, editor, ..."
              required
            />
            <Input
              label="Tên hiển thị"
              value={form.display_name}
              onChange={(e) => setForm({ ...form, display_name: e.target.value })}
              placeholder="Quản trị viên, Biên tập viên, ..."
              required
            />
          </div>
          
          <Textarea
            label="Mô tả"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            rows={2}
            placeholder="Mô tả vai trò này..."
          />

          {/* Permissions */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Quyền hạn ({form.permissions.length} đã chọn)
            </label>
            <div className="border rounded-lg p-4 max-h-80 overflow-y-auto">
              {Object.keys(permissions).map((module) => (
                <div key={module} className="mb-4 last:mb-0">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium text-gray-900 capitalize">{module}</h4>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => toggleModulePermissions(permissions[module])}
                    >
                      {permissions[module].every(p => form.permissions.includes(p.id)) ? 'Bỏ chọn tất cả' : 'Chọn tất cả'}
                    </Button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {permissions[module].map((permission) => (
                      <label key={permission.id} className="flex items-center space-x-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={form.permissions.includes(permission.id)}
                          onChange={() => togglePermission(permission.id)}
                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        <span className="text-sm text-gray-700">{permission.display_name}</span>
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setModal({ open: false, mode: 'create', role: null })}
            >
              Hủy
            </Button>
            <Button type="submit" loading={saving}>
              {modal.mode === 'create' ? 'Tạo vai trò' : 'Lưu thay đổi'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Modal */}
      <Modal
        isOpen={deleteModal.open}
        onClose={() => setDeleteModal({ open: false, role: null })}
        title="Xác nhận xóa"
      >
        <div className="p-6">
          <p className="text-gray-600">
            Bạn có chắc chắn muốn xóa vai trò <strong>{deleteModal.role?.display_name}</strong>?
          </p>
          <p className="text-sm text-gray-500 mt-2">
            Hành động này không thể hoàn tác.
          </p>
          <div className="flex justify-end gap-3 mt-6">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setDeleteModal({ open: false, role: null })}
            >
              Hủy
            </Button>
            <Button
              type="button"
              variant="danger"
              onClick={handleDelete}
              loading={saving}
            >
              Xóa vai trò
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
