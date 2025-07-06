import { useState, useEffect } from 'react';
import { Link, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { 
  ChartBarIcon, 
  ShoppingBagIcon, 
  TagIcon, 
  CircleStackIcon, 
  ClipboardDocumentListIcon, 
  ShoppingCartIcon, 
  ClockIcon, 
  UsersIcon, 
  Cog6ToothIcon, 
  UserIcon, 
  ArrowLeftOnRectangleIcon,
  ArchiveBoxIcon,
  DocumentTextIcon,
  TicketIcon,
  TableCellsIcon,
  BookmarkIcon,
  GlobeAltIcon,
  BeakerIcon,
  BellIcon,
  EnvelopeIcon,
  UserGroupIcon,
  Bars3Icon,
  XMarkIcon,
  KeyIcon,
  PhotoIcon
} from '@heroicons/react/24/outline';
import { useAdminAuth } from '../../contexts/AdminAuthContext';
import { useSalesRepAuth } from '../../contexts/SalesRepAuthContext';
import AdminNotificationBell from '../../components/admin/AdminNotificationBell';
import { initTableScrollIndicators } from '../../utils/adminUI';
import '../../styles/admin.css';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { admin, isAuthenticated: isAdminAuthenticated, loading: adminLoading, logout: adminLogout } = useAdminAuth();
  const { salesRep, isAuthenticated: isSalesRepAuthenticated, loading: salesRepLoading, logout: salesRepLogout } = useSalesRepAuth();
  const [activeMenu, setActiveMenu] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  // State to force sidebar refresh
  const [refreshKey, setRefreshKey] = useState(0);

  // Determine if user is admin or sales rep for proper display
  const isAdmin = isAdminAuthenticated;
  const isSalesRep = isSalesRepAuthenticated;
  const currentUser = isAdmin ? admin : (isSalesRep ? salesRep : null);
  const isAuthenticated = isAdmin || isSalesRep;
  const loading = adminLoading || salesRepLoading;

  useEffect(() => {
    document.title = 'Admin Dashboard - Liquor Online';
    
    // Set active menu based on current path
    const path = location.pathname.split('/').pop();
    setActiveMenu(path || 'dashboard');
    
    // Redirect to login page if not authenticated
    if (!loading && !isAuthenticated) {
      navigate('/admin');
    }
    
    // If authenticated as sales rep, ensure they're on the orders page
    if (!loading && isSalesRepAuthenticated && !location.pathname.includes('/orders')) {
      navigate('/admin/orders');
    }
  }, [location, navigate, loading, isAuthenticated, isSalesRepAuthenticated]);

  // Add event listener for Excel upload completion to refresh the sidebar
  useEffect(() => {
    // Function to handle taxonomy updates from Excel uploads
    const handleExcelUploadComplete = () => {
      console.log('Excel upload complete event received in AdminDashboard - refreshing sidebar');
      // Force sidebar re-render with a new key
      setRefreshKey(prevKey => prevKey + 1);
    };

    // Add event listener
    window.addEventListener('excelUploadComplete', handleExcelUploadComplete);
    
    // Clean up
    return () => {
      window.removeEventListener('excelUploadComplete', handleExcelUploadComplete);
    };
  }, []);

  // Initialize table scroll indicators when component mounts
  useEffect(() => {
    // Short delay to ensure DOM is fully rendered
    const timer = setTimeout(() => {
      initTableScrollIndicators();
    }, 500);
    
    return () => clearTimeout(timer);
  }, [location.pathname]);

  // Close sidebar when clicking outside on mobile
  useEffect(() => {
    const handleClickOutside = (event) => {
      const sidebar = document.getElementById('admin-sidebar');
      const toggleButton = document.getElementById('sidebar-toggle');
      
      if (sidebarOpen && 
          sidebar && 
          !sidebar.contains(event.target) && 
          toggleButton && 
          !toggleButton.contains(event.target)) {
        setSidebarOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [sidebarOpen]);

  // Close sidebar when route changes on mobile
  useEffect(() => {
    if (window.innerWidth < 768) {
      setSidebarOpen(false);
    }
  }, [location.pathname]);

  // Handle body overflow when sidebar is open on mobile
  useEffect(() => {
    if (sidebarOpen) {
      document.body.classList.add('sidebar-open');
    } else {
      document.body.classList.remove('sidebar-open');
    }
    
    return () => {
      document.body.classList.remove('sidebar-open');
    };
  }, [sidebarOpen]);

  // Handle logout based on user type
  const handleLogout = async () => {
    if (isAdmin) {
      await adminLogout();
    } else if (isSalesRep) {
      await salesRepLogout();
    }
    navigate('/admin');
  };

  // Toggle sidebar for mobile
  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  // Show loading if authentication is being checked
  if (loading) {
    return (
      <div className="admin-page flex h-screen items-center justify-center bg-white">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#c0a483] mx-auto"></div>
          <p className="mt-3 text-gray-600 font-serif">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  // Show access denied if not authenticated
  if (!isAuthenticated) {
    return (
      <div className="admin-page flex h-screen items-center justify-center bg-white border-t-2 border-b-2 border-red-600 ">
        <div className="text-center">
          <p className="text-red-600 font-bold text-xl font-serif">Access Denied</p>
          <p className="mt-2 text-gray-600 font-serif">Please log in to access the admin dashboard.</p>
          <button 
            onClick={() => navigate('/admin')}
            className="mt-4 px-4 py-2 bg-black text-white font-serif hover:bg-[#c0a483] transition-colors"
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-page flex h-screen bg-white overflow-hidden border-t-4 border-[#c0a483]">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-20 md:hidden" 
          onClick={() => setSidebarOpen(false)}
        ></div>
      )}
      
      {/* Sidebar */}
      <div 
        id="admin-sidebar"
        key={`admin-sidebar-${refreshKey}`}
        className={`fixed inset-y-0 left-0 md:static w-64 bg-black text-white flex flex-col sidebar overflow-y-auto z-30 h-screen transition-transform duration-300 ease-in-out ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        {/* Logo */}
        <div className="p-5 border-b border-gray-800 flex justify-between items-center">
          <Link to={isSalesRep ? "/admin/orders" : "/admin/dashboard"} className="flex items-center space-x-2">
            <span className="font-bold text-xl text-[#c0a483] font-serif">🥃 Liquor Online</span>
          </Link>
          <button 
            className="md:hidden text-white hover:text-[#c0a483]" 
            onClick={() => setSidebarOpen(false)}
          >
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>
        
        {/* Menu Categories - Show full menu for Admins, limited menu for Sales Reps */}
        <div className="flex-1 overflow-y-auto">
          {/* For Sales Representatives - Only show Orders section */}
          {isSalesRep && (
            <div className="py-4">
              <p className="sidebar-heading px-5 text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 font-serif">ORDERS</p>
              <NavItem 
                to="/admin/orders" 
                icon={<ClipboardDocumentListIcon className="h-5 w-5" />} 
                label="Orders" 
                active={activeMenu === 'orders'} 
              />
            </div>
          )}

          {/* For Admins - Show full menu */}
          {isAdmin && (
            <>
              <div className="py-4">
                <p className="sidebar-heading px-5 text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 font-serif">GENERAL</p>
                <NavItem 
                  to="/admin/dashboard" 
                  icon={<ChartBarIcon className="h-5 w-5" />} 
                  label="Dashboard" 
                  active={activeMenu === 'dashboard'} 
                />
                <NavItem 
                  to="/admin/dashboard/products" 
                  icon={<ShoppingBagIcon className="h-5 w-5" />} 
                  label="Products" 
                  active={activeMenu === 'products'} 
                />
                <NavItem 
                  to="/admin/dashboard/excel" 
                  icon={<TableCellsIcon className="h-5 w-5" />} 
                  label="Excel Manager" 
                  active={activeMenu === 'excel'} 
                />
                <NavItem 
                  to="/admin/dashboard/backups" 
                  icon={<ArchiveBoxIcon className="h-5 w-5" />} 
                  label="Backup Files" 
                  active={activeMenu === 'backups'} 
                />
              </div>
              
              <div className="py-4">
                <p className="sidebar-heading px-5 text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 font-serif">INVENTORY</p>
                <NavItem 
                  to="/admin/dashboard/categories" 
                  icon={<TagIcon className="h-5 w-5" />} 
                  label="Categories" 
                  active={activeMenu === 'categories'} 
                />
                <NavItem 
                  to="/admin/dashboard/brands" 
                  icon={<BookmarkIcon className="h-5 w-5" />} 
                  label="Brands" 
                  active={activeMenu === 'brands'} 
                />
                <NavItem 
                  to="/admin/dashboard/countries" 
                  icon={<GlobeAltIcon className="h-5 w-5" />} 
                  label="Countries" 
                  active={activeMenu === 'countries'} 
                />
                <NavItem 
                  to="/admin/dashboard/varietals" 
                  icon={<BeakerIcon className="h-5 w-5" />} 
                  label="Varietals" 
                  active={activeMenu === 'varietals'} 
                />
                <NavItem 
                  to="/admin/dashboard/types" 
                  icon={<TagIcon className="h-5 w-5" />} 
                  label="Types" 
                  active={activeMenu === 'types'} 
                />
              </div>
              
              <div className="py-4">
                <p className="sidebar-heading px-5 text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 font-serif">ORDERS</p>
                <NavItem 
                  to="/admin/dashboard/orders" 
                  icon={<ClipboardDocumentListIcon className="h-5 w-5" />} 
                  label="Orders" 
                  active={activeMenu === 'orders'} 
                />
              </div>
              
              <div className="py-4">
                <p className="sidebar-heading px-5 text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 font-serif">CONTENT</p>
                <NavItem 
                  to="/admin/dashboard/content-manager" 
                  icon={<TagIcon className="h-5 w-5" />} 
                  label="Content Manager" 
                  active={activeMenu === 'content-manager'} 
                />
                <NavItem 
                  to="/admin/dashboard/contact-details" 
                  icon={<EnvelopeIcon className="h-5 w-5" />} 
                  label="Contact Details" 
                  active={activeMenu === 'contact-details'} 
                />
                <NavItem 
                  to="/admin/dashboard/testimonials" 
                  icon={<ShoppingBagIcon className="h-5 w-5" />} 
                  label="Carousel Testimonials" 
                  active={activeMenu === 'testimonials'} 
                />
                <NavItem 
                  to="/admin/dashboard/client-testimonials" 
                  icon={<UserGroupIcon className="h-5 w-5" />} 
                  label="Client Testimonials" 
                  active={activeMenu === 'client-testimonials'} 
                />
                <NavItem 
                  to="/admin/dashboard/popular-categories" 
                  icon={<TagIcon className="h-5 w-5" />} 
                  label="Popular Categories" 
                  active={activeMenu === 'popular-categories'} 
                />
                <NavItem 
                  to="/admin/dashboard/top-brands" 
                  icon={<BookmarkIcon className="h-5 w-5" />} 
                  label="Top Brands" 
                  active={activeMenu === 'top-brands'} 
                />
                <NavItem 
                  to="/admin/dashboard/product-image-settings" 
                  icon={<PhotoIcon className="h-5 w-5" />} 
                  label="Product Images" 
                  active={activeMenu === 'product-image-settings'} 
                />
              </div>
              
              <div className="py-4">
                <p className="sidebar-heading px-5 text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 font-serif">CRM/USERS</p>
                
                <NavItem 
                  to="/admin/dashboard/users" 
                  icon={<UsersIcon className="h-5 w-5" />}
                  label="User Management"
                  active={activeMenu === 'users'}
                />
                <NavItem 
                  to="/admin/dashboard/notifications" 
                  icon={<BellIcon className="h-5 w-5" />}
                  label="Notifications"
                  active={activeMenu === 'notifications'}
                />
                <NavItem 
                  to="/admin/dashboard/sales-representatives"
                  icon={<UserGroupIcon className="h-5 w-5" />}
                  label="Sales Representatives"
                  active={activeMenu === 'sales-representatives'}
                />
                <NavItem 
                  to="/admin/dashboard/admin-management"
                  icon={<KeyIcon className="h-5 w-5" />}
                  label="Admin Management"
                  active={activeMenu === 'admin-management'}
                />
                <NavItem 
                  to="/admin/dashboard/newsletter-subscribers"
                  icon={<EnvelopeIcon className="h-5 w-5" />}
                  label="Newsletter Subscribers"
                  active={activeMenu === 'newsletter-subscribers'}
                />
              </div>
              
              <div className="py-4">
                <p className="sidebar-heading px-5 text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 font-serif">OTHER</p>
                <NavItem 
                  to="/admin/dashboard/discount-codes" 
                  icon={<TicketIcon className="h-5 w-5" />} 
                  label="Discount Codes" 
                  active={activeMenu === 'discount-codes'} 
                />
              </div>
              
              <div className="py-4">
                <p className="sidebar-heading px-5 text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 font-serif">POLICIES</p>
                <NavItem 
                  to="/admin/dashboard/privacy-policy" 
                  icon={<DocumentTextIcon className="h-5 w-5" />} 
                  label="Privacy Policy" 
                  active={activeMenu === 'privacy-policy'} 
                />
              </div>
              
              <div className="py-4">
                <p className="sidebar-heading px-5 text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 font-serif">SEO</p>
                <NavItem 
                  to="/admin/dashboard/seo-settings" 
                  icon={<GlobeAltIcon className="h-5 w-5" />} 
                  label="SEO Settings" 
                  active={activeMenu === 'seo-settings'} 
                />
              </div>
              
              <div className="py-4">
                <p className="sidebar-heading px-5 text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 font-serif">SETTINGS</p>
                <NavItem 
                  to="/admin/dashboard/email-templates" 
                  icon={<EnvelopeIcon className="h-5 w-5" />} 
                  label="Email Templates" 
                  active={activeMenu === 'email-templates'} 
                />
                <NavItem 
                  to="/admin/dashboard/settings" 
                  icon={<Cog6ToothIcon className="h-5 w-5" />} 
                  label="Settings" 
                  active={activeMenu === 'settings'} 
                />
              </div>
            </>
          )}
        </div>
        
        {/* Logout */}
        <div className="p-4 border-t border-gray-800">
          <button 
            onClick={handleLogout}
            className="flex items-center justify-center w-full py-2 px-4 bg-[#c0a483] hover:bg-[#a88a69] text-white rounded transition-all duration-300 font-serif"
          >
            <ArrowLeftOnRectangleIcon className="h-5 w-5 mr-2" />
            <span>Logout</span>
          </button>
        </div>
      </div>
      
      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden w-full">
        {/* Top Header */}
        <header className="bg-white shadow-sm z-10 border-b border-gray-200">
          <div className="px-4 md:px-6 py-4 flex items-center justify-between">
            {/* Mobile menu button */}
            <button 
              id="sidebar-toggle"
              className="md:hidden flex items-center justify-center h-10 w-10 rounded-md text-gray-500 hover:text-gray-900 focus:outline-none"
              onClick={toggleSidebar}
            >
              <Bars3Icon className="h-6 w-6" />
            </button>
            
            <h1 className="text-xl md:text-2xl font-serif text-gray-800 truncate">
              Welcome, <span className="hidden sm:inline">{currentUser?.username || (isSalesRep ? 'Sales Rep' : 'Admin')}!</span>
            </h1>
            
            <div className="flex items-center space-x-3 md:space-x-4">
              {isAdmin && <AdminNotificationBell />}
              <div className="h-8 w-8 rounded-full bg-[#c0a483] flex items-center justify-center text-white font-semibold shadow-sm">
                {currentUser?.username?.charAt(0).toUpperCase() || (isSalesRep ? 'S' : 'A')}
              </div>
            </div>
          </div>
        </header>
        
        {/* Content */}
        <main className="flex-1 overflow-y-auto bg-gray-50 p-4 md:p-6 content-area">
          <div className="container mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
      
      {/* CSS for responsive tables and other mobile adjustments */}
      <style jsx="true">{`
        @media (max-width: 640px) {
          .admin-table {
            display: block;
            overflow-x: auto;
            white-space: nowrap;
          }
          
          .content-area {
            padding: 1rem;
          }
          
          .content-area h1 {
            font-size: 1.5rem;
          }
          
          .content-area .container {
            padding: 0;
          }
        }
        
        /* Fix for mobile sidebar */
        @media (max-width: 768px) {
          body.sidebar-open {
            overflow: hidden;
          }
          
          #admin-sidebar {
            position: fixed;
            top: 0;
            bottom: 0;
            left: 0;
            height: 100%;
            width: 256px;
            overflow-y: auto;
            -webkit-overflow-scrolling: touch;
            z-index: 50;
          }
        }
      `}</style>
    </div>
  );
};

// Navigation Item Component
const NavItem = ({ to, icon, label, active }) => {
  return (
    <Link
      to={to}
      className={`sidebar-link flex items-center space-x-2 px-5 py-3 transition-colors font-serif uppercase ${
        active 
          ? 'bg-[#c0a483] text-white active' 
          : 'text-gray-300 hover:bg-[#c0a483] hover:text-white'
      }`}
    >
      {icon}
      <span className="whitespace-nowrap overflow-hidden text-ellipsis">{label}</span>
    </Link>
  );
};

export default AdminDashboard; 