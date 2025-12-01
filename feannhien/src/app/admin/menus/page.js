'use client';

import { useState, useEffect } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Modal from '@/components/ui/Modal';
import { 
  Plus, 
  Trash2, 
  Pencil,
  GripVertical,
  Link,
  FileText,
  Home
} from 'lucide-react';
import { menusAPI } from '@/lib/api';
import toast from 'react-hot-toast';

export default function MenusPage() {
  const [menus, setMenus] = useState([]);
  const [selectedMenu, setSelectedMenu] = useState(null);
  const [pages, setPages] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Modal states
  const [showMenuModal, setShowMenuModal] = useState(false);
  const [showItemModal, setShowItemModal] = useState(false);
  const [editingMenu, setEditingMenu] = useState(null);
  const [editingItem, setEditingItem] = useState(null);
  
  // Form states
  const [menuForm, setMenuForm] = useState({ name: '', location: 'header', status: true });
  const [itemForm, setItemForm] = useState({ 
    title: '', 
    type: 'custom', 
    url: '', 
    reference_id: null,
    target: '_self',
    parent_id: null 
  });

  useEffect(() => {
    fetchMenus();
    fetchPages();
  }, []);

  const fetchMenus = async () => {
    try {
      const response = await menusAPI.getList();
      const menusData = response.data.data || [];
      setMenus(menusData);
      
      // Update selectedMenu with fresh data or select first menu
      if (menusData.length > 0) {
        if (selectedMenu) {
          // Find and update the currently selected menu with fresh data
          const updatedMenu = menusData.find(m => m.id === selectedMenu.id);
          setSelectedMenu(updatedMenu || menusData[0]);
        } else {
          setSelectedMenu(menusData[0]);
        }
      } else {
        setSelectedMenu(null);
      }
    } catch (error) {
      console.error('Error fetching menus:', error);
      toast.error('Không thể tải danh sách menu');
    } finally {
      setLoading(false);
    }
  };

  const fetchPages = async () => {
    try {
      const response = await menusAPI.getPages();
      setPages(response.data.data || []);
    } catch (error) {
      console.error('Error fetching pages:', error);
    }
  };

  const handleSaveMenu = async () => {
    try {
      if (editingMenu) {
        await menusAPI.update(editingMenu.id, menuForm);
        toast.success('Cập nhật menu thành công');
      } else {
        await menusAPI.create(menuForm);
        toast.success('Tạo menu thành công');
      }
      setShowMenuModal(false);
      setEditingMenu(null);
      setMenuForm({ name: '', location: 'header', status: true });
      fetchMenus();
    } catch (error) {
      console.error('Error saving menu:', error);
      toast.error(error.response?.data?.message || 'Lỗi khi lưu menu');
    }
  };

  const handleDeleteMenu = async (id) => {
    if (!confirm('Bạn có chắc muốn xóa menu này?')) return;
    
    try {
      await menusAPI.delete(id);
      toast.success('Xóa menu thành công');
      if (selectedMenu?.id === id) {
        setSelectedMenu(null);
      }
      fetchMenus();
    } catch (error) {
      console.error('Error deleting menu:', error);
      toast.error('Lỗi khi xóa menu');
    }
  };

  const handleSaveItem = async () => {
    try {
      const data = {
        ...itemForm,
        url: itemForm.type === 'custom' ? itemForm.url : null,
        reference_id: itemForm.type === 'page' ? itemForm.reference_id : null
      };

      if (editingItem) {
        await menusAPI.updateItem(editingItem.id, data);
        toast.success('Cập nhật mục menu thành công');
      } else {
        await menusAPI.addItem(selectedMenu.id, data);
        toast.success('Thêm mục menu thành công');
      }
      setShowItemModal(false);
      setEditingItem(null);
      setItemForm({ title: '', type: 'custom', url: '', reference_id: null, target: '_self', parent_id: null });
      fetchMenus();
    } catch (error) {
      console.error('Error saving item:', error);
      toast.error('Lỗi khi lưu mục menu');
    }
  };

  const handleDeleteItem = async (itemId) => {
    if (!confirm('Bạn có chắc muốn xóa mục menu này?')) return;
    
    try {
      await menusAPI.deleteItem(itemId);
      toast.success('Xóa mục menu thành công');
      fetchMenus();
    } catch (error) {
      console.error('Error deleting item:', error);
      toast.error('Lỗi khi xóa mục menu');
    }
  };

  const openEditMenu = (menu) => {
    setEditingMenu(menu);
    setMenuForm({ name: menu.name, location: menu.location, status: menu.status });
    setShowMenuModal(true);
  };

  const openEditItem = (item) => {
    setEditingItem(item);
    setItemForm({
      title: item.title,
      type: item.type,
      url: item.url || '',
      reference_id: item.reference_id,
      target: item.target,
      parent_id: item.parent_id
    });
    setShowItemModal(true);
  };

  const openAddItem = (parentId = null) => {
    setEditingItem(null);
    setItemForm({ 
      title: '', 
      type: 'custom', 
      url: '', 
      reference_id: null, 
      target: '_self',
      parent_id: parentId 
    });
    setShowItemModal(true);
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'home': return <Home className="w-4 h-4" />;
      case 'page': return <FileText className="w-4 h-4" />;
      default: return <Link className="w-4 h-4" />;
    }
  };

  const locationOptions = [
    { value: 'header', label: 'Header Menu' },
    { value: 'footer', label: 'Footer Menu' },
    { value: 'sidebar', label: 'Sidebar Menu' }
  ];

  const typeOptions = [
    { value: 'home', label: 'Trang chủ' },
    { value: 'page', label: 'Trang nội dung' },
    { value: 'custom', label: 'Link tùy chỉnh' }
  ];

  const renderMenuItem = (item, level = 0) => (
    <div key={item.id} className={`${level > 0 ? 'ml-8' : ''}`}>
      <div className="flex items-center justify-between p-3 bg-white border rounded-lg mb-2 hover:shadow-sm">
        <div className="flex items-center gap-3">
          <GripVertical className="w-5 h-5 text-gray-400 cursor-move" />
          {getTypeIcon(item.type)}
          <span className="font-medium">{item.title}</span>
          {item.type === 'custom' && item.url && (
            <span className="text-sm text-gray-500">({item.url})</span>
          )}
          {!item.status && (
            <span className="px-2 py-0.5 text-xs bg-gray-100 text-gray-600 rounded">Ẩn</span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => openAddItem(item.id)}
            className="p-1.5 text-gray-500 hover:text-green-600 hover:bg-green-50 rounded"
            title="Thêm menu con"
          >
            <Plus className="w-4 h-4" />
          </button>
          <button
            onClick={() => openEditItem(item)}
            className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded"
          >
            <Pencil className="w-4 h-4" />
          </button>
          <button
            onClick={() => handleDeleteItem(item.id)}
            className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
      {item.children?.map(child => renderMenuItem(child, level + 1))}
    </div>
  );

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Quản lý Menu</h1>
            <p className="text-gray-600">Tạo và quản lý menu điều hướng</p>
          </div>
          <Button
            onClick={() => {
              setEditingMenu(null);
              setMenuForm({ name: '', location: 'header', status: true });
              setShowMenuModal(true);
            }}
          >
            <Plus className="w-5 h-5 mr-2" />
            Tạo Menu
          </Button>
        </div>

        <div className="grid grid-cols-12 gap-6">
          {/* Menu List */}
          <div className="col-span-4">
            <div className="bg-white rounded-lg shadow">
              <div className="p-4 border-b">
                <h2 className="font-semibold">Danh sách Menu</h2>
              </div>
              <div className="p-4 space-y-2">
                {menus.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">Chưa có menu nào</p>
                ) : (
                  menus.map(menu => (
                    <div
                      key={menu.id}
                      className={`p-3 rounded-lg cursor-pointer transition-colors ${
                        selectedMenu?.id === menu.id 
                          ? 'bg-green-50 border-green-200 border' 
                          : 'bg-gray-50 hover:bg-gray-100'
                      }`}
                      onClick={() => setSelectedMenu(menu)}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="font-medium">{menu.name}</h3>
                          <p className="text-sm text-gray-500">
                            {locationOptions.find(l => l.value === menu.location)?.label}
                          </p>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={(e) => { e.stopPropagation(); openEditMenu(menu); }}
                            className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            onClick={(e) => { e.stopPropagation(); handleDeleteMenu(menu.id); }}
                            className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Menu Items */}
          <div className="col-span-8">
            <div className="bg-white rounded-lg shadow">
              <div className="p-4 border-b flex items-center justify-between">
                <h2 className="font-semibold">
                  {selectedMenu ? `Cấu trúc Menu: ${selectedMenu.name}` : 'Chọn menu để chỉnh sửa'}
                </h2>
                {selectedMenu && (
                  <Button size="sm" onClick={() => openAddItem(null)}>
                    <Plus className="w-4 h-4 mr-1" />
                    Thêm mục
                  </Button>
                )}
              </div>
              <div className="p-4">
                {!selectedMenu ? (
                  <p className="text-gray-500 text-center py-12">
                    Chọn một menu từ danh sách bên trái để chỉnh sửa
                  </p>
                ) : selectedMenu.items?.length === 0 ? (
                  <div className="text-center py-12">
                    <p className="text-gray-500 mb-4">Menu chưa có mục nào</p>
                    <Button onClick={() => openAddItem(null)}>
                      <Plus className="w-5 h-5 mr-2" />
                      Thêm mục đầu tiên
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {selectedMenu.items.map(item => renderMenuItem(item))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Menu Modal */}
      <Modal
        isOpen={showMenuModal}
        onClose={() => setShowMenuModal(false)}
        title={editingMenu ? 'Sửa Menu' : 'Tạo Menu Mới'}
      >
        <div className="p-6 space-y-4">
          <Input
            label="Tên Menu"
            value={menuForm.name}
            onChange={(e) => setMenuForm({ ...menuForm, name: e.target.value })}
            placeholder="VD: Menu chính"
          />
          <Select
            label="Vị trí"
            value={menuForm.location}
            onChange={(e) => setMenuForm({ ...menuForm, location: e.target.value })}
            options={locationOptions}
          />
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="menuStatus"
              checked={menuForm.status}
              onChange={(e) => setMenuForm({ ...menuForm, status: e.target.checked })}
              className="rounded border-gray-300"
            />
            <label htmlFor="menuStatus" className="text-sm">Kích hoạt menu</label>
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <Button variant="outline" onClick={() => setShowMenuModal(false)}>
              Hủy
            </Button>
            <Button onClick={handleSaveMenu}>
              {editingMenu ? 'Cập nhật' : 'Tạo Menu'}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Menu Item Modal */}
      <Modal
        isOpen={showItemModal}
        onClose={() => setShowItemModal(false)}
        title={editingItem ? 'Sửa Mục Menu' : 'Thêm Mục Menu'}
      >
        <div className="p-6 space-y-4">
          <Input
            label="Tiêu đề"
            value={itemForm.title}
            onChange={(e) => setItemForm({ ...itemForm, title: e.target.value })}
            placeholder="VD: Giới thiệu"
          />
          <Select
            label="Loại liên kết"
            value={itemForm.type}
            onChange={(e) => setItemForm({ ...itemForm, type: e.target.value })}
            options={typeOptions}
          />
          
          {itemForm.type === 'custom' && (
            <Input
              label="URL"
              value={itemForm.url}
              onChange={(e) => setItemForm({ ...itemForm, url: e.target.value })}
              placeholder="VD: /about hoặc https://example.com"
            />
          )}
          
          {itemForm.type === 'page' && (
            <Select
              label="Chọn trang"
              value={itemForm.reference_id || ''}
              onChange={(e) => setItemForm({ ...itemForm, reference_id: parseInt(e.target.value) })}
              options={[
                { value: '', label: '-- Chọn trang --' },
                ...pages.map(p => ({ value: p.id, label: p.title }))
              ]}
            />
          )}

          <Select
            label="Mở link"
            value={itemForm.target}
            onChange={(e) => setItemForm({ ...itemForm, target: e.target.value })}
            options={[
              { value: '_self', label: 'Cùng tab' },
              { value: '_blank', label: 'Tab mới' }
            ]}
          />

          <div className="flex justify-end gap-3 pt-4">
            <Button variant="outline" onClick={() => setShowItemModal(false)}>
              Hủy
            </Button>
            <Button onClick={handleSaveItem}>
              {editingItem ? 'Cập nhật' : 'Thêm mục'}
            </Button>
          </div>
        </div>
      </Modal>
    </AdminLayout>
  );
}
