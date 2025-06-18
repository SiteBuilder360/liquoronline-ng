import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useLoadingBar } from '../contexts/LoadingBarContext';

export const useNavigationLoading = () => {
  const location = useLocation();
  const { start, complete } = useLoadingBar();

  useEffect(() => {
    // Start loading when location changes
    start();
    
    // Complete loading after a short delay to allow for component mounting
    const timer = setTimeout(() => {
      complete();
    }, 300);

    return () => {
      clearTimeout(timer);
    };
  }, [location.pathname, location.search, start, complete]);
}; 