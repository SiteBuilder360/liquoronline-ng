import { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
// Remove direct ToastContainer import
// import { ToastContainer, Slide } from 'react-toastify';
// import 'react-toastify/dist/ReactToastify.css';
// import './styles/toast-fixes.css';

// Import our custom toast portal component
import ToastPortal from './components/common/ToastPortal';

// Context Providers
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';
import { ProductProvider } from './context/ProductContext';
import { TaxonomyProvider } from './context/TaxonomyContext';
import { AdminAuthProvider } from './contexts/AdminAuthContext';
import { SalesRepAuthProvider } from './contexts/SalesRepAuthContext';
import { UserAuthProvider } from './contexts/UserAuthContext';
import { NotificationProvider } from './contexts/NotificationContext';
import { AdminNotificationProvider } from './contexts/AdminNotificationContext';
import { SocketProvider } from './context/SocketContext';
import { LoadingBarProvider } from './contexts/LoadingBarContext';

// Components
import Layout from './components/layout/Layout';
import Loader from './components/common/Loader';
import ScrollToTop from './components/common/ScrollToTop';
import ProductPage from './pages/ProductPage';
import PageWrapper from './components/common/PageWrapper';
import ProtectedCustomerRoute from './components/common/ProtectedCustomerRoute';
import ProtectedAdminRoute from './components/common/ProtectedAdminRoute';
import ProtectedSalesRepRoute from './components/common/ProtectedSalesRepRoute';
import ProtectedRegistrationRoute from './components/common/ProtectedRegistrationRoute';
import ProtectedUserRoute from './components/common/ProtectedUserRoute';

// Pages
const HomePage = lazy(() => import('./pages/HomePage'));
const ProductsPage = lazy(() => import('./pages/ProductsPage'));
const ProductDetailPage = lazy(() => import('./pages/ProductDetailPage'));
const CartPage = lazy(() => import('./pages/CartPage'));
const CheckoutPage = lazy(() => import('./pages/CheckoutPage'));
const ThankYouPage = lazy(() => import('./pages/ThankYouPage'));
const AccountPage = lazy(() => import('./pages/AccountPage'));
const MyAccountPage = lazy(() => import('./pages/MyAccountPage'));
const WishlistPage = lazy(() => import('./pages/WishlistPage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));
const ShopPage = lazy(() => import('./pages/ShopPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const RegisterPage = lazy(() => import('./pages/RegisterPage'));
const ContactInfoPage = lazy(() => import('./pages/ContactInfoPage'));
const RegisterConfirmationPage = lazy(() => import('./pages/RegisterConfirmationPage'));
const AdminLoginPage = lazy(() => import('./pages/admin/AdminLoginPage'));
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const DashboardHome = lazy(() => import('./pages/admin/DashboardHome'));
const ProductsManagement = lazy(() => import('./pages/admin/ProductsManagement'));
const ExcelManagement = lazy(() => import('./pages/admin/ExcelManagement'));
const CategoriesPage = lazy(() => import('./pages/admin/CategoriesPage'));
const BrandsPage = lazy(() => import('./pages/admin/BrandsPage'));
const CountriesPage = lazy(() => import('./pages/admin/CountriesPage'));
const VarietalsPage = lazy(() => import('./pages/admin/VarietalsPage'));
const TypesPage = lazy(() => import('./pages/admin/TypesPage'));
const UserManagementPage = lazy(() => import('./pages/admin/UserManagementPage'));
const FavoritesPage = lazy(() => import('./pages/FavoritesPage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const ExcelDemoPage = lazy(() => import('./pages/ExcelDemoPage'));
const SearchResultsPage = lazy(() => import('./pages/SearchResultsPage'));
const ContactFaqPage = lazy(() => import('./pages/ContactFaqPage'));
const TrackOrderPage = lazy(() => import('./pages/TrackOrderPage'));
const ReturnsRefundsPage = lazy(() => import('./pages/ReturnsRefundsPage'));
const ShippingDeliveryPage = lazy(() => import('./pages/ShippingDeliveryPage'));
const FinancePage = lazy(() => import('./pages/FinancePage'));
const SpecialOrdersPage = lazy(() => import('./pages/SpecialOrdersPage'));
const PrivateCommercialPage = lazy(() => import('./pages/PrivateCommercialPage'));
const FreeDrawPage = lazy(() => import('./pages/FreeDrawPage'));
const BackupsManagement = lazy(() => import('./pages/admin/BackupsManagement'));
const NotificationsPage = lazy(() => import('./pages/NotificationsPage'));
const NotificationDetailPage = lazy(() => import('./pages/NotificationDetailPage'));
const AdminNotificationsPage = lazy(() => import('./pages/admin/AdminNotificationsPage'));
const AdminNotificationDetailPage = lazy(() => import('./pages/admin/AdminNotificationDetailPage'));
const AdminOrdersPage = lazy(() => import('./pages/admin/AdminOrdersPage'));
const AdminOrderDetailPage = lazy(() => import('./pages/admin/AdminOrderDetailPage'));
const DiscountCodesPage = lazy(() => import('./pages/admin/DiscountCodesPage'));
const AdminSettings = lazy(() => import('./pages/admin/AdminSettings'));
const ForgotPassword = lazy(() => import('./pages/admin/ForgotPassword'));
const ResetPassword = lazy(() => import('./pages/admin/ResetPassword'));
const ContentManager = lazy(() => import('./pages/admin/ContentManager'));
const EmailTemplatesPage = lazy(() => import('./pages/admin/EmailTemplatesPage'));
const EmailTemplateEdit = lazy(() => import('./pages/admin/EmailTemplateEdit'));
const TestimonialsManager = lazy(() => import('./pages/admin/TestimonialsManager'));
const CategoriesManager = lazy(() => import('./pages/admin/CategoriesManager'));
const ClientTestimonialsManager = lazy(() => import('./pages/admin/ClientTestimonialsManager'));
const BrandsManager = lazy(() => import('./pages/admin/BrandsManager'));
const ProductImageManager = lazy(() => import('./pages/admin/ProductImageManager'));
const ContactDetailsManager = lazy(() => import('./pages/admin/ContactDetailsManager'));
const VerifyLoginPage = lazy(() => import('./pages/VerifyLoginPage'));
const SalesRepManagement = lazy(() => import('./pages/admin/SalesRepManagement'));
const SalesRepOrdersPage = lazy(() => import('./pages/admin/SalesRepOrdersPage'));
const SalesRepOrderDetailPage = lazy(() => import('./pages/admin/SalesRepOrderDetailPage'));
const NewsletterSubscribers = lazy(() => import('./pages/admin/NewsletterSubscribers'));
const AdminManagement = lazy(() => import('./pages/admin/AdminManagement'));
const PrivacyPolicyManager = lazy(() => import('./pages/admin/PrivacyPolicyManager'));
const PrivacyPolicyPage = lazy(() => import('./pages/PrivacyPolicyPage'));
const SEOSettings = lazy(() => import('./pages/admin/SEOSettings'));

// HOC to wrap pages with animation
const withPageAnimation = (Component) => (props) => (
  <PageWrapper>
    <Component {...props} />
  </PageWrapper>
);

// Apply animation wrapper to all pages
const AnimatedHomePage = withPageAnimation(HomePage);
const AnimatedProductsPage = withPageAnimation(ProductsPage);
const AnimatedProductDetailPage = withPageAnimation(ProductDetailPage);
const AnimatedCartPage = withPageAnimation(CartPage);
const AnimatedCheckoutPage = withPageAnimation(CheckoutPage);
const AnimatedThankYouPage = withPageAnimation(ThankYouPage);
const AnimatedAccountPage = withPageAnimation(AccountPage);
const AnimatedMyAccountPage = withPageAnimation(MyAccountPage);
const AnimatedWishlistPage = withPageAnimation(WishlistPage);
const AnimatedAboutPage = withPageAnimation(AboutPage);
const AnimatedContactPage = withPageAnimation(ContactPage);
const AnimatedNotFoundPage = withPageAnimation(NotFoundPage);
const AnimatedShopPage = withPageAnimation(ShopPage);
const AnimatedLoginPage = withPageAnimation(LoginPage);
const AnimatedRegisterPage = withPageAnimation(RegisterPage);
const AnimatedContactInfoPage = withPageAnimation(ContactInfoPage);
const AnimatedRegisterConfirmationPage = withPageAnimation(RegisterConfirmationPage);
const AnimatedAdminLoginPage = withPageAnimation(AdminLoginPage);
const AnimatedFavoritesPage = withPageAnimation(FavoritesPage);
const AnimatedProfilePage = withPageAnimation(ProfilePage);
const AnimatedExcelDemoPage = withPageAnimation(ExcelDemoPage);
const AnimatedSearchResultsPage = withPageAnimation(SearchResultsPage);
const AnimatedContactFaqPage = withPageAnimation(ContactFaqPage);
const AnimatedTrackOrderPage = withPageAnimation(TrackOrderPage);
const AnimatedReturnsRefundsPage = withPageAnimation(ReturnsRefundsPage);
const AnimatedShippingDeliveryPage = withPageAnimation(ShippingDeliveryPage);
const AnimatedFinancePage = withPageAnimation(FinancePage);
const AnimatedProductPage = withPageAnimation(ProductPage);
const AnimatedSpecialOrdersPage = withPageAnimation(SpecialOrdersPage);
const AnimatedPrivateCommercialPage = withPageAnimation(PrivateCommercialPage);
const AnimatedFreeDrawPage = withPageAnimation(FreeDrawPage);
const AnimatedBackupsManagement = withPageAnimation(BackupsManagement);
const AnimatedNotificationsPage = withPageAnimation(NotificationsPage);
const AnimatedNotificationDetailPage = withPageAnimation(NotificationDetailPage);
const AnimatedAdminNotificationsPage = withPageAnimation(AdminNotificationsPage);
const AnimatedAdminNotificationDetailPage = withPageAnimation(AdminNotificationDetailPage);
const AnimatedAdminOrdersPage = withPageAnimation(AdminOrdersPage);
const AnimatedAdminOrderDetailPage = withPageAnimation(AdminOrderDetailPage);
const AnimatedUserManagementPage = withPageAnimation(UserManagementPage);
const AnimatedVerifyLoginPage = withPageAnimation(VerifyLoginPage);
const AnimatedSalesRepOrdersPage = withPageAnimation(SalesRepOrdersPage);
const AnimatedSalesRepOrderDetailPage = withPageAnimation(SalesRepOrderDetailPage);
const AnimatedPrivacyPolicyPage = withPageAnimation(PrivacyPolicyPage);

// Admin routes with authentication context
const AdminRoutes = () => (
  <Routes>
    <Route path="/" element={<AdminDashboard />}>
      <Route index element={<DashboardHome />} />
      <Route path="products" element={<ProductsManagement />} />
      <Route path="excel" element={<ExcelManagement />} />
      <Route path="backups" element={<AnimatedBackupsManagement />} />
      <Route path="categories" element={<CategoriesPage />} />
      <Route path="brands" element={<BrandsPage />} />
      <Route path="countries" element={<CountriesPage />} />
      <Route path="varietals" element={<VarietalsPage />} />
      <Route path="types" element={<TypesPage />} />
      <Route path="notifications" element={<AnimatedAdminNotificationsPage />} />
      <Route path="notifications/:id" element={<AnimatedAdminNotificationDetailPage />} />
      <Route path="orders" element={<AnimatedAdminOrdersPage />} />
      <Route path="orders/:orderId" element={<AnimatedAdminOrderDetailPage />} />
      <Route path="discount-codes" element={<DiscountCodesPage />} />
      <Route path="settings" element={<AdminSettings />} />
      <Route path="sales-representatives" element={<SalesRepManagement />} />
      <Route path="admin-management" element={<AdminManagement />} />
      <Route path="content-manager" element={<ContentManager />} />
      <Route path="testimonials" element={<TestimonialsManager />} />
      <Route path="email-templates" element={<EmailTemplatesPage />} />
      <Route path="email-templates/:id" element={<EmailTemplateEdit />} />
      <Route path="email-templates/new" element={<EmailTemplateEdit isNew={true} />} />
      <Route path="popular-categories" element={<CategoriesManager />} />
      <Route path="client-testimonials" element={<ClientTestimonialsManager />} />
                      <Route path="top-brands" element={<BrandsManager />} />
                <Route path="product-image-settings" element={<ProductImageManager />} />
      <Route path="contact-details" element={<ContactDetailsManager />} />
      <Route path="users" element={<AnimatedUserManagementPage />} />
      <Route path="newsletter-subscribers" element={<NewsletterSubscribers />} />
      <Route path="privacy-policy" element={<PrivacyPolicyManager />} />
      <Route path="seo-settings" element={<SEOSettings />} />
    </Route>
  </Routes>
);

// Sales Representative routes with authentication context
const SalesRepRoutes = () => (
  <Routes>
    <Route path="/" element={<AdminDashboard />}>
      {/* Sales Representatives can only access the orders page */}
      <Route index element={<AnimatedSalesRepOrdersPage />} />
      <Route path=":orderId" element={<AnimatedSalesRepOrderDetailPage />} />
      <Route path="*" element={<Navigate to="/admin/orders" replace />} />
    </Route>
  </Routes>
);

function App() {
  return (
    <>
      {/* Use our custom toast portal */}
      <ToastPortal />
      
      <Router>
        <div className="font-sans text-gray-800">
          <LoadingBarProvider>
            <AdminAuthProvider>
              <SalesRepAuthProvider>
                <UserAuthProvider>
                  <NotificationProvider>
                    <AdminNotificationProvider>
                      <ProductProvider>
                        <SocketProvider>
                          <TaxonomyProvider>
                            <CartProvider>
                              <WishlistProvider>
                              <ScrollToTop />
                              <Suspense fallback={<Loader />}>
                                <Layout>
                                  <Routes>
                                    <Route path="/" element={<HomePage />} />
                                    <Route path="/products" element={<AnimatedProductsPage />} />
                                    <Route path="/product/:id" element={<AnimatedProductPage />} />
                                    <Route path="/cart" element={<AnimatedCartPage />} />
                                    <Route path="/checkout" element={<AnimatedCheckoutPage />} />
                                    <Route path="/thank-you" element={<AnimatedThankYouPage />} />
                                    <Route path="/account" element={<AnimatedAccountPage />} />
                                    
                                    {/* Protected customer route - admins cannot access */}
                                    <Route 
                                      path="/my-account" 
                                      element={<ProtectedCustomerRoute element={<AnimatedMyAccountPage />} />}
                                    />
                                    
                                    <Route path="/wishlist" element={<AnimatedWishlistPage />} />
                                    <Route path="/about" element={<AnimatedAboutPage />} />
                                    <Route path="/contact" element={<AnimatedContactPage />} />
                                    <Route path="/shop" element={<AnimatedShopPage />} />
                                    {/* <Route path="/login" element={<AnimatedLoginPage />} /> */}
                                    <Route path="/create-account" element={<AnimatedRegisterPage />} />
                                    <Route 
                                      path="/register-confirmation" 
                                      element={<ProtectedRegistrationRoute element={<AnimatedRegisterConfirmationPage />} />}
                                    />
                                    
                                                        {/* Admin Routes */}
                    <Route path="/admin" element={<AnimatedAdminLoginPage />} />
                    {/* Redirect super-admin to admin for consolidated login */}
                    <Route path="/super-admin" element={<Navigate to="/admin?tab=superadmin" replace />} />
                    <Route path="/admin/dashboard/*" element={<ProtectedAdminRoute element={<AdminRoutes />} />} />
                                    
                                    {/* Sales Representative Routes */}
                                    <Route path="/admin/orders/*" element={<ProtectedSalesRepRoute element={<SalesRepRoutes />} />} />
                                    
                                    <Route path="/favorites" element={<AnimatedFavoritesPage />} />
                                    <Route path="/profile" element={<AnimatedProfilePage />} />
                                    <Route path="/excel-demo" element={<AnimatedExcelDemoPage />} />
                                    <Route path="/contact-faq" element={<AnimatedContactFaqPage />} />
                                    <Route path="/track-order" element={<AnimatedTrackOrderPage />} />
                                    <Route path="/notifications" element={
                                      <ProtectedUserRoute element={<AnimatedNotificationsPage />} />
                                    } />
                                    <Route path="/notifications/:id" element={
                                      <ProtectedUserRoute element={<AnimatedNotificationDetailPage />} />
                                    } />
                                    <Route path="/contact-info" element={
                                      <ProtectedUserRoute element={<AnimatedContactInfoPage />} />
                                    } />
                                    <Route path="/returns-refunds" element={<AnimatedReturnsRefundsPage />} />
                                    <Route path="/shipping-delivery" element={<AnimatedShippingDeliveryPage />} />
                                    <Route path="/finance" element={<AnimatedFinancePage />} />
                                    <Route path="/special-orders" element={<AnimatedSpecialOrdersPage />} />
                                    <Route path="/private-commercial" element={<AnimatedPrivateCommercialPage />} />
                                    <Route path="/free-draw" element={<AnimatedFreeDrawPage />} />
                                                        <Route path="/admin/forgot-password" element={<ForgotPassword />} />
                    <Route path="/admin/reset-password" element={<ResetPassword />} />
                    <Route path="/verify-login" element={<AnimatedVerifyLoginPage />} />
                    <Route path="/privacy-policy" element={<AnimatedPrivacyPolicyPage />} />
                    <Route path="*" element={<AnimatedNotFoundPage />} />
                                  </Routes>
                                </Layout>
                              </Suspense>
                              </WishlistProvider>
                            </CartProvider>
                          </TaxonomyProvider>
                        </SocketProvider>
                      </ProductProvider>
                    </AdminNotificationProvider>
                  </NotificationProvider>
                </UserAuthProvider>
              </SalesRepAuthProvider>
            </AdminAuthProvider>
          </LoadingBarProvider>
        </div>
      </Router>
    </>
  );
}

export default App;
