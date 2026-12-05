import React, { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  useEffect(() => {
    // Check if session is active
    const sessionActive = sessionStorage.getItem('session_active');
    
    if (!sessionActive) {
      // Clear everything and redirect to login
      localStorage.removeItem('auth_token');
      localStorage.removeItem('current_user_id');
      window.location.href = '#/login';
      return;
    }

    // Prevent browser caching for protected pages
    const preventCache = () => {
      window.history.replaceState(null, '', window.location.href);
    };

    preventCache();

    // Handle browser back button
    const handlePopState = (e: PopStateEvent) => {
      const sessionStillActive = sessionStorage.getItem('session_active');
      
      if (!sessionStillActive) {
        // Session not active, clear and redirect
        localStorage.removeItem('auth_token');
        localStorage.removeItem('current_user_id');
        window.location.href = '#/login';
      } else {
        // Prevent navigation, stay on current page
        window.history.pushState(null, '', window.location.href);
      }
    };

    // Add state to history to prevent back navigation
    window.history.pushState(null, '', window.location.href);
    window.addEventListener('popstate', handlePopState);

    // Detect page load via browser back/forward (bfcache)
    const detectBackForward = () => {
      const perfEntries = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
      if (perfEntries.length > 0 && perfEntries[0].type === 'back_forward') {
        // Page loaded via back/forward, check session
        const sessionStillActive = sessionStorage.getItem('session_active');
        if (!sessionStillActive) {
          localStorage.removeItem('auth_token');
          localStorage.removeItem('current_user_id');
          window.location.href = '#/login';
        }
      }
    };

    detectBackForward();

    // Cleanup
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, [isAuthenticated, isLoading]);

  // Show loading state
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-brand-blue"></div>
          <p className="mt-4 text-slate-600">Loading...</p>
        </div>
      </div>
    );
  }

  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
