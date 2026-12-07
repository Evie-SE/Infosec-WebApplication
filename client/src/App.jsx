import { useCallback, useEffect, useMemo, useState } from 'react';
import Dashboard from './pages/Dashboard.jsx';
import InventoryReportPage from './pages/InventoryReport.jsx';
import ProductPage from './pages/Product.jsx';
import Sidebar from './navbar/Sidebar.jsx';
import ProductForm from './components/ProductForm.jsx';
import AuthPage from './pages/AuthPage.jsx';
import {
  createProduct,
  deleteProduct,
  getBrands,
  getCategories,
  getCurrentUser,
  getOrders,
  getProducts,
  getUsers,
  logout,
  normalizeProduct,
  updateProduct,
} from './api.js';

function App() {
  const [authUser, setAuthUser] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [activePage, setActivePage] = useState('dashboard');
  const [products, setProducts] = useState([]);
  const [currentTime] = useState(() => Date.now());
  const [brands, setBrands] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getCurrentUser()
      .then((user) => { if (!cancelled) setAuthUser(user); })
      .catch(() => { if (!cancelled) setAuthUser(null); })
      .finally(() => { if (!cancelled) setAuthChecked(true); });
    return () => { cancelled = true; };
  }, []);

  const productsWithSales = useMemo(() => {
    const salesByProduct = new Map();
    const thirtyDaysAgo = currentTime - 30 * 24 * 60 * 60 * 1000;

    orders.forEach((order) => {
      if (order.status === 'Cancelled') return;

      const orderTime = new Date(order.createdAt).getTime();
      order.items?.forEach((item) => {
        const productId = item.product?._id || item.product?.id || item.product;
        const quantity = Number(item.quantity);
        if (!productId || !Number.isFinite(quantity) || quantity <= 0) return;

        const id = String(productId);
        const productSales = salesByProduct.get(id) || { sold: 0, unitsSoldLast30Days: 0 };
        productSales.sold += quantity;
        if (!Number.isNaN(orderTime) && orderTime >= thirtyDaysAgo) {
          productSales.unitsSoldLast30Days += quantity;
        }
        salesByProduct.set(id, productSales);
      });
    });

    return products.map((product) => ({
      ...product,
      sold: salesByProduct.get(String(product.id))?.sold || 0,
      unitsSoldLast30Days: salesByProduct.get(String(product.id))?.unitsSoldLast30Days || 0,
    }));
  }, [currentTime, orders, products]);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [productList, brandList, categoryList, orderList, userList] = await Promise.all([
        getProducts(),
        getBrands(),
        getCategories(),
        getOrders(),
        getUsers(),
      ]);
      setProducts(productList);
      setBrands(brandList);
      setCategories(categoryList);
      setOrders(orderList);
      setUsers(userList);
    } catch (loadError) {
      if (loadError.status === 401) {
        setAuthUser(null);
      } else {
        setError(loadError.message);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authUser) return undefined;
    let cancelled = false;
    Promise.resolve().then(() => { if (!cancelled) loadData(); });
    return () => { cancelled = true; };
  }, [authUser, loadData]);

  const openAddForm = () => {
    setEditingProduct(null);
    setFormOpen(true);
  };

  const openEditForm = (product) => {
    setEditingProduct(product);
    setFormOpen(true);
  };

  const handleSubmit = async (values) => {
    setSaving(true);
    setError('');
    try {
      if (editingProduct) {
        const updated = await updateProduct(editingProduct.name, values);
        const normalized = normalizeProduct(updated);
        setProducts((current) => current.map((product) => (product.id === editingProduct.id ? normalized : product)));
      } else {
        const created = await createProduct(values);
        setProducts((current) => [normalizeProduct(created), ...current]);
      }
      const [brandList, categoryList] = await Promise.all([getBrands(), getCategories()]);
      setBrands(brandList);
      setCategories(categoryList);
      setFormOpen(false);
      setEditingProduct(null);
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProducts = async (ids) => {
    const targets = products.filter((product) => ids.includes(product.id));
    setError('');
    const results = await Promise.allSettled(targets.map((product) => deleteProduct(product.name)));
    const removedIds = new Set();
    results.forEach((result, index) => {
      if (result.status === 'fulfilled') {
        removedIds.add(targets[index].id);
      } else {
        setError(result.reason.message);
      }
    });
    if (removedIds.size) {
      setProducts((current) => current.filter((product) => !removedIds.has(product.id)));
    }
  };

  const handleRestockProduct = async (product, amount) => {
    setError('');
    try {
      const updated = await updateProduct(product.name, { stock: (Number(product.stock) || 0) + amount });
      const normalized = normalizeProduct(updated);
      setProducts((current) => current.map((item) => (item.id === product.id ? normalized : item)));
    } catch (restockError) {
      setError(restockError.message);
      throw restockError;
    }
  };

  const handleLogout = async () => {
    try { await logout(); } catch { /* clear local session regardless */ }
    setAuthUser(null);
    setProducts([]);
    setOrders([]);
    setUsers([]);
    setBrands([]);
    setCategories([]);
    setActivePage('dashboard');
  };

  if (!authChecked) {
    return <div className="grid min-h-[100dvh] place-items-center bg-slate-100 text-sm text-slate-500">Loading…</div>;
  }

  if (!authUser) {
    return <AuthPage onAuthenticated={(user) => setAuthUser(user)} />;
  }

  return (
    <div className="flex h-dvh min-h-0 overflow-hidden bg-slate-100">
      <Sidebar
        initialActiveItem={activePage}
        onChange={setActivePage}
        onLogout={handleLogout}
        user={authUser}
      />
      <div className="min-h-0 min-w-0 flex-1 overflow-x-hidden overflow-y-auto">
        {error && (
          <div className="m-4 flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 sm:m-8">
            <span>{error}</span>
            <button
              type="button"
              onClick={loadData}
              className="shrink-0 rounded-lg bg-rose-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-rose-800"
            >
              Retry
            </button>
          </div>
        )}
        {loading ? (
          <div className="grid h-[60vh] place-items-center text-sm text-slate-500">Loading data from the API…</div>
        ) : activePage === 'products' ? (
          <ProductPage products={productsWithSales} onAddProduct={openAddForm} onEditProduct={openEditForm} />
        ) : activePage === 'inventory-report' ? (
          <InventoryReportPage
            products={productsWithSales}
            onDeleteProducts={handleDeleteProducts}
            onRestockProduct={handleRestockProduct}
          />
        ) : (
          <Dashboard
            products={productsWithSales}
            orders={orders}
            users={users}
            currentTime={currentTime}
            user={authUser}
            onViewProducts={() => setActivePage('products')}
          />
        )}
      </div>
      {formOpen && (
        <ProductForm
          product={editingProduct}
          brands={brands}
          categories={categories}
          saving={saving}
          onSubmit={handleSubmit}
          onClose={() => {
            setFormOpen(false);
            setEditingProduct(null);
          }}
        />
      )}
    </div>
  );
}

export default App;
