'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Card, { CardBody } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Table, { TableHead, TableBody, TableRow, TableCell } from '@/components/ui/Table';
import Badge from '@/components/ui/Badge';
import Pagination from '@/components/ui/Pagination';
import Modal from '@/components/ui/Modal';
import { Plus, Pencil, Trash2, Search, Image as ImageIcon, Star } from 'lucide-react';
import { productsAPI } from '@/lib/api';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

const getImageUrl = (path) => {
  if (!path) return '';
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${API_URL}${cleanPath}`;
};

const statusOptions = [
  { value: '', label: 'Tất cả trạng thái' },
  { value: 'draft', label: 'Nháp' },
  { value: 'published', label: 'Đã đăng' },
  { value: 'archived', label: 'Lưu trữ' },
];

const statusVariants = {
  draft: 'default',
  published: 'success',
  archived: 'warning',
};

const statusLabels = {
  draft: 'Nháp',
  published: 'Đã đăng',
  archived: 'Lưu trữ',
};

const formatPrice = (price) => {
  if (!price) return '-';
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
};

export default function ProductsClient({ initialProducts = [], initialPagination = {} }) {
  const [products, setProducts] = useState(initialProducts);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState(initialPagination.page ? initialPagination : { page: 1, total: 0, totalPages: 1 });
  const [filters, setFilters] = useState({ search: '', category_id: '', status: '' });
  const [deleteModal, setDeleteModal] = useState({ open: false, product: null });
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [pagination.page, filters]);

  const fetchCategories = async () => {
    try {
      const response = await productsAPI.getCategories();
      setCategories(response.data.data || []);
    } catch (error) {
      console.error('Failed to fetch categories:', error);
    }
  };

  const fetchProducts = async () => {
    try {
      setLoading(true);
      
      // Filter out empty values
      const cleanFilters = Object.fromEntries(
        Object.entries(filters).filter(([key, value]) => value !== '' && value !== null && value !== undefined)
      );
      
      const response = await productsAPI.getProducts({
        page: pagination.page,
        limit: 10,
        ...cleanFilters,
      });
      setProducts(response.data.data || []);
      setPagination(response.data.meta || { page: 1, total: 0, totalPages: 1 });
    } catch (error) {
      console.error('Products fetch error:', error);
      toast.error('Không thể tải danh sách sản phẩm');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteModal.product) return;
    try {
      await productsAPI.deleteProduct(deleteModal.product.id);
      toast.success('Xóa sản phẩm thành công');
      setDeleteModal({ open: false, product: null });
      fetchProducts();
    } catch (error) {
      toast.error('Không thể xóa sản phẩm');
    }
  };

  const categoryOptions = [
    { value: '', label: 'Tất cả danh mục' },
    ...categories.map((cat) => ({ value: cat.id, label: cat.name })),
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Sản phẩm</h1>
          <p className="text-gray-500">Quản lý danh sách sản phẩm</p>
        </div>
        <Link href="/admin/products/new">
          <Button>
            <Plus className="w-4 h-4" />
            Thêm sản phẩm
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <Card>
        <CardBody>
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Tìm kiếm sản phẩm..."
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                className="pl-10"
              />
            </div>
            <Select
              options={categoryOptions}
              value={filters.category_id}
              onChange={(e) => setFilters({ ...filters, category_id: e.target.value })}
              className="w-full md:w-48"
            />
            <Select
              options={statusOptions}
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value })}
              className="w-full md:w-40"
            />
          </div>
        </CardBody>
      </Card>

      {/* Table */}
      <Card>
        <CardBody className="p-0">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-600"></div>
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500">Chưa có sản phẩm nào</p>
            </div>
          ) : (
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell isHeader>Ảnh</TableCell>
                  <TableCell isHeader>Tên sản phẩm</TableCell>
                  <TableCell isHeader>SKU</TableCell>
                  <TableCell isHeader>Danh mục</TableCell>
                  <TableCell isHeader>Giá</TableCell>
                  <TableCell isHeader>Trạng thái</TableCell>
                  <TableCell isHeader className="w-24">Thao tác</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {products.map((product) => (
                  <TableRow key={product.id}>
                    <TableCell>
                      {product.featuredImage ? (
                        <img
                          src={getImageUrl(product.featuredImage.thumbnail_small || product.featuredImage.path)}
                          alt={product.name}
                          className="w-12 h-12 object-cover rounded"
                        />
                      ) : (
                        <div className="w-12 h-12 bg-gray-100 rounded flex items-center justify-center">
                          <ImageIcon className="w-6 h-6 text-gray-400" />
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="max-w-md">
                        <div className="flex items-center gap-2">
                          <p className="font-medium text-gray-900 line-clamp-1">{product.name}</p>
                          {product.is_featured && (
                            <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                          )}
                        </div>
                        <p className="text-xs text-gray-400">/{product.slug}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <p className="text-gray-600">{product.sku || '-'}</p>
                    </TableCell>
                    <TableCell>
                      <p className="text-gray-600">{product.category?.name || '-'}</p>
                    </TableCell>
                    <TableCell>
                      <div>
                        {product.sale_price && product.sale_price < product.price ? (
                          <>
                            <p className="font-medium text-red-600">{formatPrice(product.sale_price)}</p>
                            <p className="text-xs text-gray-400 line-through">{formatPrice(product.price)}</p>
                          </>
                        ) : (
                          <p className="font-medium text-gray-900">{formatPrice(product.price)}</p>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={statusVariants[product.status]}>
                        {statusLabels[product.status]}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/admin/products/${product.id}`}
                          className="p-1.5 rounded-lg hover:bg-gray-100"
                        >
                          <Pencil className="w-4 h-4 text-gray-500" />
                        </Link>
                        <button
                          onClick={() => setDeleteModal({ open: true, product })}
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

      {/* Delete Modal */}
      <Modal
        isOpen={deleteModal.open}
        onClose={() => setDeleteModal({ open: false, product: null })}
        title="Xác nhận xóa"
        size="sm"
      >
        <div className="p-6">
          <p className="text-gray-600">
            Bạn có chắc chắn muốn xóa sản phẩm{' '}
            <strong>{deleteModal.product?.name}</strong>?
          </p>
          <div className="flex justify-end gap-3 mt-6">
            <Button
              variant="secondary"
              onClick={() => setDeleteModal({ open: false, product: null })}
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
