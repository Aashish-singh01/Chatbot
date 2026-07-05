import { useEffect } from 'react';
import { AuthProvider } from './context/AuthContext';
import useAuth from './hooks/useAuth';
import ChatScreen from './components/ChatScreen';
import AuthScreen from './components/AuthScreen';

function AppContent() {
  const { isLoggedIn, loading, checkAuthStatus } = useAuth();

  useEffect(() => {
    checkAuthStatus();
  }, [checkAuthStatus]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-violet-50 dark:bg-[#120f17]">
        <div className="text-sm font-medium text-violet-600 dark:text-violet-300">
          Loading...
        </div>
      </div>
    );
  }

  return isLoggedIn ? <ChatScreen /> : <AuthScreen />;
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
