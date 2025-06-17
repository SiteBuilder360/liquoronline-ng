import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import LoadingBar from 'react-top-loading-bar';
import NavBar from './NavBar';
import Footer from './Footer';
import ChatWidget from './ChatWidget';
import ScrollToTop from './ScrollToTop';
import { useLoadingBar } from '../../contexts/LoadingBarContext';
import { useNavigationLoading } from '../../hooks/useNavigationLoading';

const Layout = ({ children }) => {
  const location = useLocation();
  const { ref } = useLoadingBar();
  
  // Use navigation loading hook
  useNavigationLoading();

  // Scroll to top on route change
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  // Add meta viewport tag for responsiveness
  useEffect(() => {
    // Check if viewport meta tag exists, if not add it
    let viewportMeta = document.querySelector('meta[name="viewport"]');
    if (!viewportMeta) {
      viewportMeta = document.createElement('meta');
      viewportMeta.name = 'viewport';
      viewportMeta.content = 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no';
      document.head.appendChild(viewportMeta);
    } else {
      // Update it to ensure proper responsive behavior
      viewportMeta.content = 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no';
    }
  }, []);

  return (
    <div className="flex flex-col min-h-screen font-sans">
      {/* Top Loading Bar */}
      <LoadingBar
        color="#c0a483"
        ref={ref}
        height={3}
        shadow={true}
        waitingTime={400}
      />
      <NavBar />
      <main className="flex-grow">
        {children}
      </main>
      <Footer />
      <ScrollToTop />
      <ChatWidget />
    </div>
  );
};

export default Layout;
