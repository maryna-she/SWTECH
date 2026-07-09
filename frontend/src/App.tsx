import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';
import { LanguageProvider } from './context/LanguageContext';
import Layout from './Layout';
import ScrollToTop from './components/ScrollToTop';
import SavedItemsSync from './components/SavedItemsSync';
import AccountPage from './pages/Account/AccountPage';
import AdminPage from './pages/Admin/AdminPage';
import AboutPage from './pages/About/AboutPage';
import CartPage from './pages/Cart/CartPage';
import CheckoutPage from './pages/Checkout/CheckoutPage';
import ContactsPage from './pages/Contacts/ContactsPage';
import HomePage from './pages/Home/HomePage';
import LoginPage from './pages/Login/LoginPage';
import NotFoundPage from './pages/NotFound/NotFoundPage';
import ProductDetailPage from './pages/Products/ProductDetailPage';
import ProductsPage from './pages/Products/ProductsPage';
import RegisterPage from './pages/Register/RegisterPage';
import WishlistPage from './pages/Wishlist/WishlistPage';
import PrivacyPage from './pages/Privacy/PrivacyPage';
import ImprintPage from './pages/Imprint/ImprintPage';

function App() {
  return (
    <LanguageProvider>
    <AuthProvider>
      <CartProvider>
      <WishlistProvider>
        <BrowserRouter>
          <ScrollToTop />
          <SavedItemsSync />
          <Routes>
            {/* Pages with footer */}
            <Route element={<Layout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/products" element={<ProductsPage />} />
              <Route path="/products/:productId" element={<ProductDetailPage />} />
              <Route path="/cart" element={<CartPage />} />
              <Route path="/checkout" element={<CheckoutPage />} />
              <Route path="/wishlist" element={<WishlistPage />} />
              <Route path="/account" element={<AccountPage />} />
              <Route path="/admin" element={<AdminPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/contacts" element={<ContactsPage />} />
              <Route path="/privacy" element={<PrivacyPage />} />
              <Route path="/imprint" element={<ImprintPage />} />
            </Route>

            {/* Auth & utility pages — no footer */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </BrowserRouter>
      </WishlistProvider>
      </CartProvider>
    </AuthProvider>
    </LanguageProvider>
  );
}

export default App;
