import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Navigate, Route, Routes, useLocation, useMatch, useNavigate } from 'react-router-dom';
import { AnimatePresence, LazyMotion } from 'motion/react';
import './App.css';
import { supabase } from './services/supabaseClient';
import { getProductos } from './services/productosService';
import { crearPedido } from './services/pedidosService';
import { iniciarPagoStripe } from './services/pagosService';
import { sendOrderConfirmationEmail } from './services/emailService';
import { useLocalStorage } from './hooks/useLocalStorage';

import { BUILDER_OPTIONS } from './constants/products';

import Navbar from './components/Navbar/Navbar';
import Hero from './components/Hero/Hero';
import Catalog from './components/Catalog/Catalog';
import ProductDetail from './components/Catalog/ProductDetail';
import PCBuilder from './components/PCBuilder/PCBuilder';
import Footer from './components/Footer/Footer';
import Advantages from './components/Advantages/Advantages';
import CartModal from './components/Modals/CartModal';
import LoginModal from './components/Modals/LoginModal';
import Contact from './components/Contact/Contact';
import PedidoConfirmado from './pages/PedidoConfirmado';
import ResetPassword from './components/Auth/ResetPassword';
import PageTransition from './components/PageTransition/PageTransition';

const VIEW_PATHS = {
  home: '/',
  catalog: '/catalogo',
  builder: '/pc-builder',
  contact: '/contacto',
  checkout: '/checkout',
};

const DEFAULT_BUILDER_CONFIG = {
  cpu: BUILDER_OPTIONS.cpu[0],
  gpu: BUILDER_OPTIONS.gpu[2],
  ram: BUILDER_OPTIONS.ram[1],
  ssd: BUILDER_OPTIONS.ssd[0],
  gabinete: BUILDER_OPTIONS.gabinete[0],
};

const getActiveView = (pathname) => {
  if (pathname.startsWith('/catalogo')) return 'catalog';
  if (pathname === '/pc-builder') return 'builder';
  if (pathname === '/contacto') return 'contact';
  if (pathname === '/checkout') return 'checkout';
  return 'home';
};

const getGoogleAuthErrorMessage = (error) => {
  const originalMessage = String(error?.message ?? error ?? '').trim();

  if (/cancel|access_denied|closed|denied|rechaz/i.test(originalMessage)) {
    return 'El inicio de sesión con Google fue cancelado. Puedes intentarlo nuevamente.';
  }

  if (/provider.*not enabled|unsupported provider|google.*disabled/i.test(originalMessage)) {
    return 'El acceso con Google todavía no está habilitado. Inténtalo más tarde o usa tu correo y contraseña.';
  }

  return originalMessage
    ? `No se pudo iniciar sesión con Google: ${originalMessage}`
    : 'No se pudo completar el inicio de sesión con Google. Inténtalo nuevamente.';
};

const loadMotionFeatures = () => import('./components/PageTransition/motionFeatures')
  .then((module) => module.default);

function App() {
  const navigate = useNavigate();
  const location = useLocation();
  const productMatch = useMatch('/catalogo/:productId');
  const activeView = getActiveView(location.pathname);

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [location.pathname]);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [cart, setCart] = useLocalStorage('pc-assembly-cart', []);
  const [builderConfig, setBuilderConfig] = useLocalStorage(
    'pc-assembly-builder',
    DEFAULT_BUILDER_CONFIG,
  );
  const cartItems = Array.isArray(cart) ? cart : [];

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [cartMessage, setCartMessage] = useState({ type: '', message: '' });
  const [isCheckoutProcessing, setIsCheckoutProcessing] = useState(false);

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginNombre, setLoginNombre] = useState('');
  const [authMessage, setAuthMessage] = useState({ type: '', message: '' });
  const [isAuthProcessing, setIsAuthProcessing] = useState(false);
  const [isGoogleProcessing, setIsGoogleProcessing] = useState(false);
  const authLockRef = useRef(false);
  const googleAuthLockRef = useRef(false);
  const isGoogleAuthPendingRef = useRef(location.pathname === '/auth/callback');
  const checkoutLockRef = useRef(false);

  const [dbProducts, setDbProducts] = useState([]);
  const [productsStatus, setProductsStatus] = useState('loading');
  const [productsError, setProductsError] = useState('');

  const setActiveView = useCallback((view) => {
    navigate(VIEW_PATHS[view] ?? '/');
    window.scrollTo(0, 0);
  }, [navigate]);

  const loadProducts = useCallback(async () => {
    setProductsStatus('loading');
    setProductsError('');

    try {
      const data = await getProductos();
      setDbProducts(data);
      setProductsStatus('success');
    } catch (error) {
      setDbProducts([]);
      setProductsStatus('error');
      setProductsError(error.message || 'No se pudo cargar el catálogo.');
    }
  }, []);

  useEffect(() => {
    let isCancelled = false;

    getProductos()
      .then((data) => {
        if (isCancelled) return;
        setDbProducts(data);
        setProductsStatus('success');
      })
      .catch((error) => {
        if (isCancelled) return;
        setDbProducts([]);
        setProductsStatus('error');
        setProductsError(error.message || 'No se pudo cargar el catálogo.');
      });

    return () => {
      isCancelled = true;
    };
  }, []);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);

      if (session && isGoogleAuthPendingRef.current) {
        setIsLoginOpen(false);
        setIsGoogleProcessing(false);
        setAuthMessage({ type: '', message: '' });
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (location.pathname !== '/auth/callback') return undefined;

    let isCancelled = false;

    const completeGoogleSignIn = async () => {
      const searchParams = new URLSearchParams(location.search);
      const hashParams = new URLSearchParams(location.hash.replace(/^#/, ''));
      const oauthError = searchParams.get('error_description')
        || hashParams.get('error_description')
        || searchParams.get('error')
        || hashParams.get('error');
      const storedReturnPath = sessionStorage.getItem('google-oauth-return-path');
      const returnPath = storedReturnPath?.startsWith('/') && !storedReturnPath.startsWith('//')
        ? storedReturnPath
        : '/';

      sessionStorage.removeItem('google-oauth-return-path');

      if (oauthError) {
        if (isCancelled) return;
        setAuthMessage({ type: 'error', message: getGoogleAuthErrorMessage(oauthError) });
        setIsLoginOpen(true);
        setIsGoogleProcessing(false);
        googleAuthLockRef.current = false;
        isGoogleAuthPendingRef.current = false;
        navigate(returnPath, { replace: true });
        return;
      }

      const { data: { session }, error } = await supabase.auth.getSession();
      if (isCancelled) return;

      setIsGoogleProcessing(false);
      googleAuthLockRef.current = false;
      isGoogleAuthPendingRef.current = false;

      if (error || !session) {
        setAuthMessage({
          type: 'error',
          message: getGoogleAuthErrorMessage(error),
        });
        setIsLoginOpen(true);
      } else {
        setUser(session.user);
        setIsLoginOpen(false);
        setAuthMessage({ type: '', message: '' });
      }

      navigate(returnPath, { replace: true });
    };

    completeGoogleSignIn();

    return () => {
      isCancelled = true;
    };
  }, [location.hash, location.pathname, location.search, navigate]);

  useEffect(() => {
    if (productsStatus !== 'success') return;

    setCart((previousCart) => {
      const currentCart = Array.isArray(previousCart) ? previousCart : [];
      return currentCart.flatMap((item) => {
        if (item.isCustom) return [item];

        const currentProduct = dbProducts.find((product) => product.id === item.id);
        if (!currentProduct || currentProduct.stock <= 0) return [];

        return [{
          ...item,
          ...currentProduct,
          quantity: Math.min(Math.max(1, Number(item.quantity) || 1), currentProduct.stock),
        }];
      });
    });
  }, [dbProducts, productsStatus, setCart]);

  const products = useMemo(() => {
    let filtered = dbProducts;

    if (selectedCategory !== 'all') {
      filtered = filtered.filter((product) => product.category === selectedCategory);
    }

    const query = searchQuery.trim().toLocaleLowerCase('es');
    if (query) {
      filtered = filtered.filter((product) => {
        const name = String(product.name ?? '').toLocaleLowerCase('es');
        const description = String(product.description ?? '').toLocaleLowerCase('es');
        const specs = Array.isArray(product.specs) ? product.specs : [];

        return name.includes(query)
          || description.includes(query)
          || specs.some((spec) => String(spec ?? '').toLocaleLowerCase('es').includes(query));
      });
    }

    return filtered;
  }, [dbProducts, searchQuery, selectedCategory]);

  const modalProduct = useMemo(() => {
    const productId = Number(productMatch?.params.productId);
    return dbProducts.find((product) => product.id === productId) ?? null;
  }, [dbProducts, productMatch?.params.productId]);

  const viewProductDetail = (product) => {
    navigate(`/catalogo/${product.id}`);
    window.scrollTo(0, 0);
  };

  const closeProductDetail = () => {
    navigate('/catalogo');
    window.scrollTo(0, 0);
  };

  const setCartOpen = (open) => {
    setIsCartOpen(open);
    setCartMessage({ type: '', message: '' });

    if (open) {
      navigate('/checkout');
    } else if (location.pathname === '/checkout') {
      navigate('/catalogo');
    }
  };

  const addToCart = (product) => {
    if (product.stock <= 0) {
      setCartMessage({ type: 'error', message: `${product.name} está agotado.` });
      setCartOpen(true);
      return;
    }

    setCart((previousCart) => {
      const currentCart = Array.isArray(previousCart) ? previousCart : [];
      const existing = currentCart.find((item) => item.id === product.id && !item.isCustom);

      if (existing) {
        if (existing.quantity >= product.stock) {
          setCartMessage({
            type: 'error',
            message: `Solo hay ${product.stock} unidad(es) disponibles de ${product.name}.`,
          });
          return currentCart;
        }

        return currentCart.map((item) => (
          item.id === product.id && !item.isCustom
            ? { ...item, ...product, quantity: item.quantity + 1 }
            : item
        ));
      }

      return [...currentCart, { ...product, quantity: 1 }];
    });

    setCartOpen(true);
  };

  const removeFromCart = (itemId) => {
    setCart((previousCart) => (
      Array.isArray(previousCart)
        ? previousCart.filter((item) => item.id !== itemId)
        : []
    ));
    setCartMessage({ type: '', message: '' });
  };

  const updateCartQuantity = (itemId, newQuantity) => {
    if (newQuantity <= 0) {
      removeFromCart(itemId);
      return;
    }

    setCart((previousCart) => {
      const currentCart = Array.isArray(previousCart) ? previousCart : [];
      return currentCart.map((item) => {
        if (item.id !== itemId) return item;

        if (!item.isCustom && newQuantity > item.stock) {
          setCartMessage({
            type: 'error',
            message: `Solo hay ${item.stock} unidad(es) disponibles de ${item.name}.`,
          });
          return { ...item, quantity: item.stock };
        }

        return { ...item, quantity: newQuantity };
      });
    });
  };

  const getCartTotal = () => cartItems.reduce(
    (total, item) => total + (Number(item.price) * Number(item.quantity)),
    0,
  );

  const getCartCount = () => cartItems.reduce(
    (count, item) => count + Number(item.quantity),
    0,
  );

  const addCustomPcToCart = () => {
    const totalPrice = builderConfig.cpu.price
      + builderConfig.gpu.price
      + builderConfig.ram.price
      + builderConfig.ssd.price
      + builderConfig.gabinete.price;

    const customPcProduct = {
      id: `custom-${crypto.randomUUID()}`,
      name: `Nova Custom PC (${builderConfig.gabinete.id === 'ice' ? 'Ice White' : 'Midnight Black'})`,
      price: totalPrice,
      isCustom: true,
      configPc: {
        cpu: builderConfig.cpu.id,
        gpu: builderConfig.gpu.id,
        ram: builderConfig.ram.id,
        ssd: builderConfig.ssd.id,
        gabinete: builderConfig.gabinete.id,
      },
      specs: [
        builderConfig.cpu.name,
        builderConfig.gpu.name,
        builderConfig.ram.name,
        builderConfig.ssd.name,
        builderConfig.gabinete.name,
      ],
      image: builderConfig.gabinete.id === 'ice'
        ? '/images/pc_2_1779304486929.png'
        : '/images/pc_1_1779304111464.png',
      quantity: 1,
    };

    setCart((previousCart) => [
      ...(Array.isArray(previousCart) ? previousCart : []),
      customPcProduct,
    ]);
    setCartOpen(true);
  };

  const handleLogin = async (event) => {
    event.preventDefault();
    if (authLockRef.current) return;

    authLockRef.current = true;
    setIsAuthProcessing(true);
    setAuthMessage({ type: '', message: '' });

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: loginEmail.trim(),
        password: loginPassword,
      });

      if (error) {
        setAuthMessage({ type: 'error', message: error.message });
        return;
      }

      setIsLoginOpen(false);
      setLoginEmail('');
      setLoginPassword('');
      setAuthMessage({ type: '', message: '' });

      if (location.pathname === '/checkout') {
        setIsCartOpen(true);
      }
    } catch (error) {
      setAuthMessage({ type: 'error', message: error.message || 'No se pudo iniciar sesión.' });
    } finally {
      authLockRef.current = false;
      setIsAuthProcessing(false);
    }
  };

  const handleRegister = async (event) => {
    event.preventDefault();
    if (authLockRef.current) return;

    authLockRef.current = true;
    setIsAuthProcessing(true);
    setAuthMessage({ type: '', message: '' });

    try {
      const { data, error } = await supabase.auth.signUp({
        email: loginEmail.trim(),
        password: loginPassword,
        options: {
          data: { nombre: loginNombre.trim() },
        },
      });

      if (error) {
        setAuthMessage({ type: 'error', message: error.message });
        return;
      }

      setLoginPassword('');
      setLoginNombre('');
      setAuthMessage({
        type: 'success',
        message: data.session
          ? 'Cuenta creada correctamente. Tu sesión ya está activa.'
          : 'Cuenta creada. Revisa tu correo para confirmar el acceso.',
      });
    } catch (error) {
      setAuthMessage({ type: 'error', message: error.message || 'No se pudo crear la cuenta.' });
    } finally {
      authLockRef.current = false;
      setIsAuthProcessing(false);
    }
  };

  const handleGoogleSignIn = async () => {
    if (googleAuthLockRef.current || authLockRef.current) return;

    googleAuthLockRef.current = true;
    isGoogleAuthPendingRef.current = true;
    setIsGoogleProcessing(true);
    setAuthMessage({ type: '', message: '' });

    const currentPath = `${location.pathname}${location.search}`;
    sessionStorage.setItem('google-oauth-return-path', currentPath);

    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });

      if (error) {
        setAuthMessage({ type: 'error', message: getGoogleAuthErrorMessage(error) });
        setIsGoogleProcessing(false);
        googleAuthLockRef.current = false;
        isGoogleAuthPendingRef.current = false;
        sessionStorage.removeItem('google-oauth-return-path');
        return;
      }

      if (!data?.url) {
        setAuthMessage({
          type: 'error',
          message: 'Supabase no devolvió una dirección válida para iniciar sesión con Google.',
        });
        setIsGoogleProcessing(false);
        googleAuthLockRef.current = false;
        isGoogleAuthPendingRef.current = false;
        sessionStorage.removeItem('google-oauth-return-path');
      }
    } catch (error) {
      setAuthMessage({ type: 'error', message: getGoogleAuthErrorMessage(error) });
      setIsGoogleProcessing(false);
      googleAuthLockRef.current = false;
      isGoogleAuthPendingRef.current = false;
      sessionStorage.removeItem('google-oauth-return-path');
    }
  };

  const handlePasswordReset = async (event) => {
    event.preventDefault();
    if (authLockRef.current) return;

    authLockRef.current = true;
    setIsAuthProcessing(true);
    setAuthMessage({ type: '', message: '' });

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(loginEmail.trim(), {
        redirectTo: `${window.location.origin}/actualizar-contrasena`,
      });

      setAuthMessage(error
        ? { type: 'error', message: error.message }
        : { type: 'success', message: 'Te enviamos un enlace para restablecer tu contraseña.' });
    } catch (error) {
      setAuthMessage({ type: 'error', message: error.message || 'No se pudo enviar el enlace.' });
    } finally {
      authLockRef.current = false;
      setIsAuthProcessing(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  const handleCheckout = async () => {
  if (checkoutLockRef.current || cartItems.length === 0) return;

  if (!user) {
    setIsCartOpen(false);
    setAuthMessage({ type: '', message: '' });
    setIsLoginOpen(true);
    return;
  }

  checkoutLockRef.current = true;
  setIsCheckoutProcessing(true);
  setCartMessage({ type: '', message: '' });

  try {
    const { data, error } = await crearPedido(cartItems);

    if (error) {
      setCartMessage({ type: 'error', message: error.message || 'No se pudo procesar el pedido.' });
      return;
    }

    const subtotal = getCartTotal();
    const customerName = user.user_metadata?.nombre
      || user.user_metadata?.full_name
      || user.email?.split('@')[0]
      || 'Cliente';

    try {
      await sendOrderConfirmationEmail({
        orderId: data.id_pedido,
        orderDate: data.fecha_pedido ?? new Date(),
        customerName,
        customerEmail: user.email,
        shippingAddress: '',
        customerPhone: user.phone ?? user.user_metadata?.phone ?? '',
        items: cartItems,
        subtotal,
        shippingCost: 0,
        taxItbis: 0,
        total: Number(data.total ?? subtotal),
        paymentMethod: 'Tarjeta mediante Stripe',
        cardLast4: '',
        orderStatus: 'Pendiente de pago',
        estimatedDelivery: '5–7 días laborables después de confirmar el pago',
        currency: 'USD',
      });
    } catch (emailError) {
      console.error('No se pudo enviar la confirmación del pedido por EmailJS:', emailError);
    }

    const { url, error: pagoError } = await iniciarPagoStripe(data.id_pedido);

    if (pagoError) {
      setCartMessage({ type: 'error', message: pagoError.message || 'No se pudo iniciar el pago.' });
      return;
    }

    // El carrito se limpia en /pedido-confirmado, después de que Stripe redirige de vuelta
    window.location.href = url;
  } catch (error) {
    setCartMessage({ type: 'error', message: error.message || 'No se pudo procesar el pedido.' });
  } finally {
    checkoutLockRef.current = false;
    setIsCheckoutProcessing(false);
  }
};

  const catalogProps = {
    products,
    selectedCategory,
    setSelectedCategory,
    searchQuery,
    setSearchQuery,
    onProductClick: viewProductDetail,
    onAddToCart: addToCart,
    status: productsStatus,
    errorMessage: productsError,
    onRetry: loadProducts,
  };

  return (
    <div className="app-container">
      <Navbar
        activeView={activeView}
        setActiveView={setActiveView}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        setSelectedCategory={setSelectedCategory}
        resultCount={products.length}
        user={user}
        handleLogout={handleLogout}
        setIsLoginOpen={(open) => {
          setAuthMessage({ type: '', message: '' });
          setIsLoginOpen(open);
        }}
        setIsCartOpen={setCartOpen}
        cartCount={getCartCount()}
      />

      <main className="main-content-flow">
        <LazyMotion features={loadMotionFeatures} strict>
          <AnimatePresence mode="wait" initial={false}>
            <PageTransition key={location.pathname}>
              <Routes location={location}>
                <Route
                  path="/"
                  element={(
                    <>
                      <Hero
                        setActiveView={setActiveView}
                        setSelectedCategory={setSelectedCategory}
                        setSearchQuery={setSearchQuery}
                        onProductDetail={(productId) => navigate(`/catalogo/${productId}`)}
                      />
                      <Advantages />
                      <Catalog {...catalogProps} products={products.slice(0, 3)} />
                    </>
                  )}
                />
                <Route path="/catalogo" element={<Catalog {...catalogProps} />} />
                <Route
                  path="/catalogo/:productId"
                  element={productsStatus === 'success' && !modalProduct
                    ? <Navigate to="/catalogo" replace />
                    : (
                      <ProductDetail
                        modalProduct={modalProduct}
                        closeProductDetail={closeProductDetail}
                        addToCart={addToCart}
                        viewProductDetail={viewProductDetail}
                        products={dbProducts}
                        status={productsStatus}
                        errorMessage={productsError}
                        onRetry={loadProducts}
                      />
                    )}
                />
                <Route
                  path="/pc-builder"
                  element={(
                    <PCBuilder
                      builderConfig={builderConfig}
                      setBuilderConfig={setBuilderConfig}
                      addCustomPcToCart={addCustomPcToCart}
                    />
                  )}
                />
                <Route path="/contacto" element={<Contact setActiveView={setActiveView} />} />
                <Route
                  path="/pedido-confirmado"
                  element={<PedidoConfirmado setCart={setCart} />}
                />
                <Route path="/checkout" element={<Catalog {...catalogProps} />} />
                <Route
                  path="/actualizar-contrasena"
                  element={<ResetPassword onComplete={() => navigate('/')} />}
                />
                <Route
                  path="/auth/callback"
                  element={<p role="status">Completando inicio de sesión con Google...</p>}
                />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </PageTransition>
          </AnimatePresence>
        </LazyMotion>
      </main>

      <Footer
        setActiveView={setActiveView}
        setSelectedCategory={setSelectedCategory}
      />

      <CartModal
        isCartOpen={isCartOpen || (location.pathname === '/checkout' && !isLoginOpen)}
        setIsCartOpen={setCartOpen}
        cart={cartItems}
        updateCartQuantity={updateCartQuantity}
        removeFromCart={removeFromCart}
        getCartTotal={getCartTotal}
        getCartCount={getCartCount}
        onCheckout={handleCheckout}
        onExploreCatalog={() => {
          setIsCartOpen(false);
          navigate('/catalogo');
        }}
        isProcessing={isCheckoutProcessing}
        message={cartMessage}
      />

      <LoginModal
        isLoginOpen={isLoginOpen}
        setIsLoginOpen={setIsLoginOpen}
        handleLogin={handleLogin}
        handleRegister={handleRegister}
        handleGoogleSignIn={handleGoogleSignIn}
        handlePasswordReset={handlePasswordReset}
        loginEmail={loginEmail}
        setLoginEmail={setLoginEmail}
        loginPassword={loginPassword}
        setLoginPassword={setLoginPassword}
        loginNombre={loginNombre}
        setLoginNombre={setLoginNombre}
        authMessage={authMessage}
        setAuthMessage={setAuthMessage}
        isProcessing={isAuthProcessing}
        isGoogleProcessing={isGoogleProcessing}
      />
    </div>
  );
}

export default App;
