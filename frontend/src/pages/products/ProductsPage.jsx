import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Plus, Trash2, Edit2, FolderPlus } from 'lucide-react';
import api from '@/services/api';
import { formatCurrency } from '@/config/business/localization.config';
import { Button } from '@/components/ui/button';
import { Input, Label } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { DataTable } from '@/components/ui/data-table';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { LoadingState } from '@/components/ui/loading-state';

export function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [inventoryItems, setInventoryItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showProductModal, setShowProductModal] = useState(false);
  const [showCatModal, setShowCatModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  const [catName, setCatName] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [recipeIngredients, setRecipeIngredients] = useState([]);
  const [form, setForm] = useState({
    name: '',
    categoryId: '',
    price: '',
    taxRate: '5',
    description: '',
    isAvailable: true,
  });

  const load = async () => {
    try {
      const [pRes, cRes, iRes] = await Promise.all([
        api.get('/products'),
        api.get('/products/categories'),
        api.get('/inventory').catch(() => ({ data: { items: [] } })),
      ]);
      setProducts(pRes.data.products || []);
      setCategories(cRes.data.categories || []);
      setInventoryItems(iRes.data.items || []);
    } catch {
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSaveCategory = async (e) => {
    e.preventDefault();
    try {
      await api.post('/products/categories', { name: catName });
      toast.success('Category added');
      setCatName('');
      setShowCatModal(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add category');
    }
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    try {
      const formData = new FormData();
      formData.append('name', form.name);
      formData.append('categoryId', form.categoryId);
      formData.append('price', String(Number(form.price)));
      formData.append('taxRate', String(Number(form.taxRate)));
      formData.append('description', form.description || '');
      formData.append('isAvailable', String(form.isAvailable));
      const validRecipe = recipeIngredients
        .filter((r) => r.inventoryItemId && Number(r.quantity) > 0)
        .map((r) => ({ inventoryItemId: r.inventoryItemId, quantity: Number(r.quantity) }));
      formData.append('recipeIngredients', JSON.stringify(validRecipe));
      if (imageFile) {
        formData.append('image', imageFile);
      }

      const config = { headers: { 'Content-Type': 'multipart/form-data' } };
      if (editingProduct) {
        await api.put(`/products/${editingProduct._id}`, formData, config);
        toast.success('Product updated');
      } else {
        await api.post('/products', formData, config);
        toast.success('Product created');
      }
      setShowProductModal(false);
      setEditingProduct(null);
      setImageFile(null);
      setImagePreview('');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save product');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/products/${id}`);
      toast.success('Product deleted');
      load();
    } catch {
      toast.error('Failed to delete product');
    }
  };

  const openEdit = (p) => {
    setEditingProduct(p);
    setImageFile(null);
    setImagePreview(p.imageUrl || '');
    setRecipeIngredients(
      (p.recipeIngredients || []).map((r) => ({
        inventoryItemId: r.inventoryItemId?._id || r.inventoryItemId || '',
        quantity: String(r.quantity || ''),
      }))
    );
    setForm({
      name: p.name,
      categoryId: p.categoryId?._id || p.categoryId || '',
      price: String(p.price),
      taxRate: String(p.taxRate ?? 5),
      description: p.description || '',
      isAvailable: p.isAvailable,
    });
    setShowProductModal(true);
  };

  const columns = [
    {
      header: 'Image',
      cell: ({ row }) =>
        row.original.imageUrl ? (
          <img
            src={row.original.imageUrl}
            alt={row.original.name}
            className="h-10 w-10 rounded-[var(--radius-sm)] object-cover"
          />
        ) : (
          <div className="h-10 w-10 rounded-[var(--radius-sm)] bg-[var(--color-secondary)] flex items-center justify-center text-[10px] text-[var(--color-text-muted)]">
            N/A
          </div>
        ),
    },
    { accessorKey: 'name', header: 'Product Name' },
    {
      header: 'Category',
      accessorFn: (row) => row.categoryId?.name || 'Uncategorized',
    },
    {
      header: 'Price',
      cell: ({ row }) => formatCurrency(row.original.price),
    },
    {
      header: 'Tax',
      cell: ({ row }) => `${row.original.taxRate ?? 5}%`,
    },
    {
      header: 'Status',
      cell: ({ row }) => (
        <Badge variant={row.original.isAvailable ? 'success' : 'error'}>
          {row.original.isAvailable ? 'Available' : 'Out of Stock'}
        </Badge>
      ),
    },
    {
      header: 'Actions',
      cell: ({ row }) => (
        <div className="flex gap-1">
          <Button variant="ghost" size="icon" onClick={() => openEdit(row.original)}>
            <Edit2 className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" onClick={() => handleDelete(row.original._id)}>
            <Trash2 className="h-4 w-4 text-[var(--color-error)]" />
          </Button>
        </div>
      ),
    },
  ];

  if (loading) return <LoadingState label="Loading menu & products..." />;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold">Menu & Products</h2>
          <p className="text-sm text-[var(--color-text-secondary)]">Manage categories, pricing, taxes, and availability.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setShowCatModal(true)}>
            <FolderPlus className="h-4 w-4" />
            Add Category
          </Button>
          <Button
            onClick={() => {
              setEditingProduct(null);
              setImageFile(null);
              setImagePreview('');
              setRecipeIngredients([]);
              setForm({ name: '', categoryId: categories[0]?._id || '', price: '', taxRate: '5', description: '', isAvailable: true });
              setShowProductModal(true);
            }}
          >
            <Plus className="h-4 w-4" />
            Add Product
          </Button>
        </div>
      </div>

      <DataTable columns={columns} data={products} searchPlaceholder="Search products..." />

      {/* Category Modal */}
      <Dialog open={showCatModal} onOpenChange={setShowCatModal}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>New Category</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSaveCategory} className="space-y-4">
            <div className="space-y-1.5">
              <Label>Category Name</Label>
              <Input required value={catName} onChange={(e) => setCatName(e.target.value)} placeholder="e.g., Beverages" />
            </div>
            <Button type="submit" className="w-full">Save Category</Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* Product Modal */}
      <Dialog open={showProductModal} onOpenChange={setShowProductModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingProduct ? 'Edit Product' : 'Add Product'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSaveProduct} className="space-y-3">
            <div className="space-y-1">
              <Label>Product Name</Label>
              <Input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="space-y-1">
              <Label>Category</Label>
              <select
                required
                value={form.categoryId}
                onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                className="flex h-10 w-full rounded-[var(--radius-input)] border border-[var(--color-input-border)] bg-[var(--color-input-background)] px-3 text-sm"
              >
                <option value="">Select category</option>
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Price</Label>
                <Input type="number" step="0.01" required value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
              </div>
              <div className="space-y-1">
                <Label>Tax Rate (%)</Label>
                <Input type="number" step="0.1" value={form.taxRate} onChange={(e) => setForm({ ...form, taxRate: e.target.value })} />
              </div>
            </div>
            <div className="space-y-1">
              <Label>Description</Label>
              <Input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
            <div className="space-y-1">
              <Label>Product Image (JPEG, PNG, WEBP, max 5MB)</Label>
              <Input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => {
                  const file = e.target.files?.[0] || null;
                  setImageFile(file);
                  if (file) {
                    setImagePreview(URL.createObjectURL(file));
                  }
                }}
              />
              {imagePreview && (
                <img
                  src={imagePreview}
                  alt="Preview"
                  className="mt-2 h-20 w-20 rounded-[var(--radius-sm)] object-cover border border-[var(--color-border)]"
                />
              )}
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.isAvailable}
                onChange={(e) => setForm({ ...form, isAvailable: e.target.checked })}
              />
              Available for ordering
            </label>

            {/* Recipe / Inventory Link Section */}
            <div className="space-y-2 border-t border-[var(--color-border)] pt-3">
              <div className="flex items-center justify-between">
                <Label>Link Inventory Ingredients (Auto-Deduct)</Label>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    setRecipeIngredients((prev) => [
                      ...prev,
                      { inventoryItemId: inventoryItems[0]?._id || '', quantity: '0.1' },
                    ])
                  }
                  disabled={inventoryItems.length === 0}
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Ingredient
                </Button>
              </div>
              {inventoryItems.length === 0 ? (
                <p className="text-xs text-[var(--color-text-muted)]">Add items in Inventory first to link them here.</p>
              ) : (
                recipeIngredients.map((ing, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <select
                      value={ing.inventoryItemId}
                      onChange={(e) =>
                        setRecipeIngredients((prev) =>
                          prev.map((row, i) => (i === idx ? { ...row, inventoryItemId: e.target.value } : row))
                        )
                      }
                      className="flex h-9 flex-1 rounded-[var(--radius-input)] border border-[var(--color-input-border)] bg-[var(--color-input-background)] px-2 text-xs"
                    >
                      <option value="">Select ingredient</option>
                      {inventoryItems.map((inv) => (
                        <option key={inv._id} value={inv._id}>
                          {inv.name} ({inv.unit})
                        </option>
                      ))}
                    </select>
                    <Input
                      type="number"
                      step="0.001"
                      min="0.001"
                      value={ing.quantity}
                      onChange={(e) =>
                        setRecipeIngredients((prev) =>
                          prev.map((row, i) => (i === idx ? { ...row, quantity: e.target.value } : row))
                        )
                      }
                      placeholder="Qty"
                      className="h-9 w-24 text-xs"
                    />
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      className="h-9 w-9 text-[var(--color-error)]"
                      onClick={() => setRecipeIngredients((prev) => prev.filter((_, i) => i !== idx))}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))
              )}
            </div>

            <Button type="submit" className="w-full">Save Product</Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
export default ProductsPage;
