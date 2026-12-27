import { useEffect, useMemo, useState } from 'react';
import { isSupabaseConfigured, supabase } from './lib/supabase';
import { DEMO_CATEGORIES } from './data/demoProducts';
import Header from './components/Header';
import HeroBanner from './components/HeroBanner';
import CategoryFilter from './components/CategoryFilter';
import ProductGrid from './components/ProductGrid';
import CartDrawer from './components/CartDrawer';
import Footer from './components/Footer';
import AdminLogin from './components/admin/AdminLogin';
import AdminDashboard from './components/admin/AdminDashboard';

export default function App() {
  const [isAdminRoute, setIsAdminRoute] = useState(
    () => window.location.pathname === '/admin'
  );
  const [session, setSession] = useState(null);

  const [categories, setCategories] = useState(DEMO_CATEGORIES);
  const [products, setProducts] = useState([]);
  const [loadError, setLoadError] = useState(false);
  const [loading, setLoading] = useState(isSupabaseConfigured);

  const [selectedCategoryId, setSelectedCategoryId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [cartItems, setCartItems] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // مزامنة مسار /admin مع زر الرجوع في المتصفح
  useEffect(() => {
    const onPopState = () => {
      setIsAdminRoute(window.location.pathname === '/admin');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  function navigateTo(path) {
    window.history.pushState({}, '', path);
    setIsAdminRoute(path === '/admin');
  }

  // متابعة جلسة تسجيل الدخول للأدمن
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
    });

    return () => subscription.unsubscribe();
  }, []);

  // جلب الأقسام والمنتجات من Supabase
  async function loadStoreData() {
    if (!isSupabaseConfigured || !supabase) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setLoadError(false);
    const [catRes, prodRes] = await Promise.all([
      supabase.from('categories').select('*').order('sort_order', { ascending: true }),
      supabase.from('products').select('id, name, description, price, category_id, image_url, in_stock, created_at').order('created_at', { ascending: false }),
    ]);

    if (!catRes.error && catRes.data?.length) {
      setCategories(catRes.data);
    }
    if (prodRes.error) {
      setProducts([]);
      setLoadError(true);
    } else {
      setProducts(prodRes.data || []);
    }
    setLoading(false);
  }

  useEffect(() => {
    loadStoreData();
  }, []);

  // تصفية المنتجات حسب القسم والبحث
  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      const matchesCat =
        selectedCategoryId === null || p.category_id === selectedCategoryId;
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        (p.description || '').toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [products, selectedCategoryId, searchQuery]);

  function handleAddToCart(product) {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  }

  function handleUpdateQuantity(productId, newQty) {
    if (newQty <= 0) {
      setCartItems((prev) => prev.filter((item) => item.id !== productId));
      return;
    }
    setCartItems((prev) =>
      prev.map((item) =>
        item.id === productId ? { ...item, quantity: newQty } : item
      )
    );
  }

  function handleRemoveItem(productId) {
    setCartItems((prev) => prev.filter((item) => item.id !== productId));
  }

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  if (isAdminRoute) {
    if (!session) {
      return <AdminLogin onBackToStore={() => navigateTo('/')} />;
    }
    return (
      <AdminDashboard
        categories={categories}
        products={products}
        onRefreshStore={loadStoreData}
        onBackToStore={() => navigateTo('/')}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Header
        cartCount={cartCount}
        onOpenCart={() => setIsCartOpen(true)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      <main className="flex-1">
        <HeroBanner isDemoMode={!isSupabaseConfigured} />

        <CategoryFilter
          categories={categories}
          selectedCategoryId={selectedCategoryId}
          onSelectCategory={setSelectedCategoryId}
        />

        <ProductGrid
          products={filteredProducts}
          categories={categories}
          loading={loading}
          error={loadError}
          cartItems={cartItems}
          onAddToCart={handleAddToCart}
          onUpdateQuantity={handleUpdateQuantity}
        />
      </main>

      <Footer />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearCart={() => setCartItems([])}
      />
    </div>
  );
}
