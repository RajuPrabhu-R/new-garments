import { useEffect, useMemo, useRef, useState } from 'react';
import { Routes, Route, Navigate, useNavigate, useParams, useLocation } from 'react-router-dom';
import { ArrowUp } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { HERO_FEATURED_IDS, getProductBySlug, getProductPath } from './data/products';
import {
  getDefaultProducts,
  INITIAL_ORDERS,
  INITIAL_CUSTOMERS,
  loadProducts,
  saveProducts,
  loadOrders,
  saveOrders,
  loadCustomers,
  saveCustomers,
} from './data/store';
import Navbar from './components/Navbar';
import ReserveHome from './components/ReserveHome';
import ProductDetailsPage from './components/ProductDetailsPage';
import CollectionListingPage from './components/CollectionListingPage';
import WishlistPage from './components/WishlistPage';
import { RetailPage, PrestigePage } from './components/InfoPages';
import SearchPage from './components/SearchPage';
import LoginPage from './components/LoginPage';
import CartPage from './components/CartPage';
import AdminPage from './components/AdminPage';
import AccountPage from './components/AccountPage';
import Footer from './components/Footer';

gsap.registerPlugin(ScrollTrigger);

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname]);

  return null;
}

function ScrollToTopButton() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 320);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="Scroll to top"
      className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-40 flex h-10 w-10 items-center justify-center bg-[#0A0A0A] text-white border border-white/15 hover:bg-[#222222] transition-all cursor-pointer shadow-sm"
    >
      <ArrowUp size={16} strokeWidth={1.7} />
    </button>
  );
}

function ProductRoute({
  products,
  currency,
  wishlistIds,
  onToggleWishlist,
  onAddToCart,
  onSelectProduct,
  onBack,
}) {
  const { slug } = useParams();
  const product = products.find((p) => p.slug === slug) || getProductBySlug(slug);

  if (!product) {
    return <Navigate to="/" replace />;
  }

  return (
    <ProductDetailsPage
      product={product}
      currency={currency}
      wishlistIds={wishlistIds}
      onToggleWishlist={onToggleWishlist}
      onAddToCart={onAddToCart}
      onSelectProduct={onSelectProduct}
      onBack={onBack}
    />
  );
}

function HomePage({
  featuredHeroProducts,
  outerwearProducts,
  heavyweightProducts,
  essentialsProducts,
  currency,
  wishlist,
  onToggleWishlist,
  onSelectProduct,
  onQuickAdd,
  onOpenCart,
}) {
  const mainRef = useRef(null);
  const { collection } = useParams();

  // Scroll to matching section if visiting /collections/:collection
  useEffect(() => {
    if (!collection) return;
    const map = {
      outerwear: '#row-1',
      '247': '#row-2',
      heavyweight: '#row-2',
      essentials: '#row-3',
      vault: '#bento',
    };
    const target = map[collection.toLowerCase()];
    if (target) {
      const timer = setTimeout(() => {
        const el = document.querySelector(target);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 120);
      return () => clearTimeout(timer);
    }
  }, [collection]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.utils.toArray('.product-grid').forEach((grid) => {
        const cards = grid.querySelectorAll('.product-card');
        gsap.from(cards, {
          y: 30,
          opacity: 0,
          duration: 0.75,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: grid,
            start: 'top 86%',
            once: true,
          },
        });
      });

      gsap.utils.toArray('.bento-grid').forEach((grid) => {
        const cards = grid.querySelectorAll('.bento-card');
        gsap.from(cards, {
          y: 34,
          opacity: 0,
          scale: 0.985,
          duration: 0.85,
          stagger: 0.1,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: grid,
            start: 'top 85%',
            once: true,
          },
        });
      });

      gsap.utils.toArray('.bento-card img').forEach((img) => {
        gsap.fromTo(
          img,
          { scale: 1.08 },
          {
            scale: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: img,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.6,
            },
          }
        );
      });

      ScrollTrigger.refresh();
    }, mainRef);

    return () => ctx.revert();
  }, []);

  return (
    <main ref={mainRef}>
      {/* Full-Bleed Represent Hero with Video Reel + Featured Products */}
      <HeroSection
        featuredProducts={featuredHeroProducts}
        currency={currency}
        onQuickView={onSelectProduct}
        onQuickAdd={(product, size) => {
          onQuickAdd(product, size, product.colors[0]?.name);
          onOpenCart();
        }}
      />

      {/* Row 1 — Outerwear & Tailoring with Exact Represent Toolbar */}
      <ProductRow
        id="row-1"
        title="New In Outerwear"
        ctaLabel="Shop Outerwear"
        products={outerwearProducts}
        currency={currency}
        wishlistIds={wishlist}
        onToggleWishlist={onToggleWishlist}
        onQuickView={onSelectProduct}
        onQuickAdd={onQuickAdd}
        showToolbar
      />

      {/* Row 2 — 247 Heavyweight Essentials */}
      <ProductRow
        id="row-2"
        title="247 On A Mission"
        ctaLabel="Shop 247 Collection"
        products={heavyweightProducts}
        currency={currency}
        wishlistIds={wishlist}
        onToggleWishlist={onToggleWishlist}
        onQuickView={onSelectProduct}
        onQuickAdd={onQuickAdd}
      />

      {/* Represent Split Gateway + 2x2 Category Bento Cards */}
      <BentoShowcase />

      {/* Row 3 — Bottoms, Knitwear & Carry */}
      <ProductRow
        id="row-3"
        title="Essentials & Carry"
        ctaLabel="Shop All Essentials"
        products={essentialsProducts}
        currency={currency}
        wishlistIds={wishlist}
        onToggleWishlist={onToggleWishlist}
        onQuickView={onSelectProduct}
        onQuickAdd={onQuickAdd}
      />
    </main>
  );
}

export default function App() {
  const navigate = useNavigate();
  const location = useLocation();
  const isHomePage = location.pathname === '/';
  const isProductPage = location.pathname.startsWith('/products/');
  const isSearchPage = location.pathname === '/search';
  const isLoginPage = location.pathname === '/login' || location.pathname === '/account';
  const isAdminPage = location.pathname.startsWith('/admin');

  const [products, setProducts] = useState(() => loadProducts());
  const [orders, setOrders] = useState(() => loadOrders());
  const [customers, setCustomers] = useState(() => loadCustomers());
  const [currency, setCurrency] = useState('USD');
  const [activeLine, setActiveLine] = useState('Garments');
  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem('garments_cart_v1');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [wishlist, setWishlist] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('garments_wishlist_v1'));
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });
  const [toast, setToast] = useState(null);

  useEffect(() => {
    saveProducts(products);
  }, [products]);

  useEffect(() => {
    saveOrders(orders);
  }, [orders]);

  useEffect(() => {
    saveCustomers(customers);
  }, [customers]);

  useEffect(() => {
    try {
      localStorage.setItem('garments_cart_v1', JSON.stringify(cart));
    } catch {
      // ignore storage errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem('garments_wishlist_v1', JSON.stringify(wishlist));
    } catch {
      // ignore storage errors
    }
  }, [wishlist]);

  // Update page title dynamically on product slug routes
  useEffect(() => {
    if (isProductPage) {
      const slug = location.pathname.replace('/products/', '').replace(/\/$/, '');
      const found = products.find((p) => p.slug === slug) || getProductBySlug(slug);
      document.title = found
        ? `${found.name} — GARMENTS`
        : 'GARMENTS — Luxury Menswear & The Vault Sale';
    } else {
      document.title = 'GARMENTS — Luxury Menswear & The Vault Sale';
    }
  }, [isProductPage, location.pathname, products]);

  const showToast = (msg) => {
    setToast(msg);
    window.clearTimeout(window.__garmentsToastTimer);
    window.__garmentsToastTimer = window.setTimeout(() => setToast(null), 2200);
  };

  const handleSelectProduct = (product) => {
    navigate(getProductPath(product));
  };

  const stockOf = (product) =>
    (products.find((p) => p.id === product.id) || product).stock ?? 10;

  // Units of one product in the bag, across all sizes and colours
  const unitsInCart = (items, productId) =>
    items.reduce((sum, i) => (i.product.id === productId ? sum + i.qty : sum), 0);

  const handleAddToCart = (product, size, colorName) => {
    if (unitsInCart(cart, product.id) >= stockOf(product)) {
      showToast(stockOf(product) === 0 ? 'Sold out' : 'No more stock available');
      return;
    }
    const chosenSize = size || product.sizes[1] || product.sizes[0];
    const chosenColor = colorName || product.colors[0]?.name || 'Default';
    const key = `${product.id}__${chosenSize}__${chosenColor}`;

    setCart((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) => (i.key === key ? { ...i, qty: i.qty + 1 } : i));
      }
      return [...prev, { key, product, size: chosenSize, color: chosenColor, qty: 1 }];
    });

    showToast(`Added ${product.name} — Size ${chosenSize}`);
  };

  const handleUpdateQty = (key, delta) => {
    const item = cart.find((i) => i.key === key);
    if (delta > 0 && item && unitsInCart(cart, item.product.id) >= stockOf(item.product)) {
      showToast('No more stock available');
      return;
    }
    setCart((prev) =>
      prev
        .map((i) => (i.key === key ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0)
    );
  };

  const handleRemoveItem = (key) => {
    setCart((prev) => prev.filter((i) => i.key !== key));
  };

  const handleToggleWishlist = (productId) => {
    setWishlist((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  };

  const handleSelectLine = (line) => {
    setActiveLine(line);
    if (line === '247') {
      navigate('/collections/247');
    } else {
      navigate('/collections/outerwear');
    }
  };

  const handleAddProduct = (payload) => {
    const newProduct = { ...payload, id: `gm-${Date.now()}` };
    setProducts((prev) => [newProduct, ...prev]);
    showToast(`Created ${newProduct.name}`);
  };

  const handleUpdateProduct = (id, patch) => {
    setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
    showToast('Product updated');
  };

  const handleDeleteProduct = (id) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
    showToast('Product deleted');
  };

  const handleUpdateOrderStatus = (orderId, status) => {
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
    showToast(`Order ${orderId} → ${status}`);
  };

  const handlePlaceOrder = (cartItems, totalUSD) => {
    const id = `GM-${Math.floor(10483 + Math.random() * 89000)}`;
    const newOrder = {
      id,
      date: new Date().toISOString().slice(0, 10),
      customerName: 'Guest Customer',
      customerEmail: 'guest@example.com',
      status: 'Processing',
      items: cartItems.map((it) => ({
        productId: it.product.id,
        name: it.product.name,
        size: it.size,
        color: it.color,
        qty: it.qty,
        priceUSD: it.product.priceUSD,
      })),
      totalUSD,
      shippingAddress: 'Entered at checkout',
    };
    setOrders((prev) => [newOrder, ...prev]);
    // Decrement product stock
    setProducts((prev) =>
      prev.map((p) => {
        const bought = cartItems
          .filter((it) => it.product.id === p.id)
          .reduce((sum, it) => sum + it.qty, 0);
        return bought > 0 ? { ...p, stock: Math.max(0, (p.stock ?? 10) - bought) } : p;
      })
    );
  };

  const handleResetStore = () => {
    const defaults = getDefaultProducts();
    setProducts(defaults);
    setOrders(INITIAL_ORDERS);
    setCustomers(INITIAL_CUSTOMERS);
    showToast('Demo data reset');
  };

  const featuredHeroProducts = useMemo(
    () =>
      HERO_FEATURED_IDS.map((id) => products.find((p) => p.id === id)).filter(Boolean),
    [products]
  );

  const outerwearProducts = useMemo(
    () => products.filter((p) => p.row === 'outerwear'),
    [products]
  );
  const heavyweightProducts = useMemo(
    () => products.filter((p) => p.row === 'heavyweight'),
    [products]
  );
  const essentialsProducts = useMemo(
    () => products.filter((p) => p.row === 'essentials'),
    [products]
  );

  const totalCartCount = cart.reduce((acc, i) => acc + i.qty, 0);

  return (
    <div className="min-h-screen bg-white text-[#0D0E0E]">
      <ScrollToTop />
      {!isAdminPage && (
        <Navbar
          cartCount={totalCartCount}
          wishlistCount={wishlist.length}
          activeLine={activeLine}
          onSelectLine={handleSelectLine}
          currency={currency}
          onCurrencyChange={setCurrency}
          onOpenCart={() => navigate('/cart')}
          onOpenSearch={() => navigate('/search')}
          forceSolid={!isHomePage && !isLoginPage}
          hideSearchIcon={isSearchPage}
          onGoHome={() => {
            navigate('/');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      )}

      <Routes>
        <Route
          path="/"
          element={
            <ReserveHome
              products={products}
              currency={currency}
              wishlistIds={wishlist}
              onToggleWishlist={handleToggleWishlist}
              onSelectProduct={handleSelectProduct}
              onQuickAdd={handleAddToCart}
            />
          }
        />
        <Route
          path="/collection/:collection"
          element={
            <CollectionListingPage
              products={products}
              currency={currency}
              wishlistIds={wishlist}
              onToggleWishlist={handleToggleWishlist}
              onQuickView={handleSelectProduct}
              onQuickAdd={handleAddToCart}
            />
          }
        />
        <Route
          path="/collections/:collection"
          element={
            <CollectionListingPage
              products={products}
              currency={currency}
              wishlistIds={wishlist}
              onToggleWishlist={handleToggleWishlist}
              onQuickView={handleSelectProduct}
              onQuickAdd={handleAddToCart}
            />
          }
        />
        <Route
          path="/wishlist"
          element={
            <WishlistPage
              products={products}
              currency={currency}
              wishlistIds={wishlist}
              onToggleWishlist={handleToggleWishlist}
              onQuickView={handleSelectProduct}
              onQuickAdd={handleAddToCart}
            />
          }
        />
        <Route
          path="/search"
          element={
            <SearchPage
              products={products}
              currency={currency}
              wishlistIds={wishlist}
              onToggleWishlist={handleToggleWishlist}
              onQuickView={handleSelectProduct}
              onQuickAdd={handleAddToCart}
            />
          }
        />
        <Route
          path="/cart"
          element={
            <CartPage
              products={products}
              items={cart}
              currency={currency}
              wishlistIds={wishlist}
              onToggleWishlist={handleToggleWishlist}
              onUpdateQty={handleUpdateQty}
              onRemove={handleRemoveItem}
              onPlaceOrder={handlePlaceOrder}
              onClearCart={() => setCart([])}
              onQuickAdd={handleAddToCart}
            />
          }
        />
        <Route
          path="/admin"
          element={
            // Demo admin: no sign-in yet, so it only opens in local development
            !import.meta.env.DEV ? (
              <Navigate to="/" replace />
            ) : (
            <AdminPage
              products={products}
              orders={orders}
              customers={customers}
              currency={currency}
              onAddProduct={handleAddProduct}
              onUpdateProduct={handleUpdateProduct}
              onDeleteProduct={handleDeleteProduct}
              onUpdateOrderStatus={handleUpdateOrderStatus}
              onResetStore={handleResetStore}
            />
            )
          }
        />
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/account"
          element={
            <AccountPage
              products={products}
              orders={orders}
              wishlistIds={wishlist}
              cartCount={totalCartCount}
              currency={currency}
              onToggleWishlist={handleToggleWishlist}
              onSelectProduct={handleSelectProduct}
              onQuickAdd={handleAddToCart}
              onNotify={showToast}
            />
          }
        />
        <Route path="/retail" element={<RetailPage />} />
        <Route path="/prestige" element={<PrestigePage />} />
        <Route
          path="/products/:slug"
          element={
            <ProductRoute
              products={products}
              currency={currency}
              wishlistIds={wishlist}
              onToggleWishlist={handleToggleWishlist}
              onAddToCart={(product, size, color) => {
                handleAddToCart(product, size, color);
                navigate('/cart');
              }}
              onSelectProduct={handleSelectProduct}
              onBack={() => navigate('/')}
            />
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {!isAdminPage && <Footer currency={currency} onCurrencyChange={setCurrency} />}
      {!isAdminPage && <ScrollToTopButton />}

      {toast && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[100] bg-[#0D0E0E] text-white px-5 py-2.5 text-[11px] font-medium uppercase tracking-[0.05em]">
          {toast}
        </div>
      )}
    </div>
  );
}