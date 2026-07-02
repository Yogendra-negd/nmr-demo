import { useEffect } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { useAppSelector } from './redux/hooks';
import { selectThemeMode } from './redux/slices/themeSlice';
import { AppRoutes } from './routes/AppRoutes';
import { ErrorBoundary } from './components/common/ErrorBoundary';

function App() {
  const themeMode = useAppSelector(selectThemeMode);

  // Keep the <html> element's class in sync with the Redux theme state so
  // Tailwind's `dark:` variants apply globally.
  useEffect(() => {
    const root = document.documentElement;
    if (themeMode === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [themeMode]);

  return (
    <ErrorBoundary>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
      <ToastContainer position="top-right" autoClose={3000} theme={themeMode} />
    </ErrorBoundary>
  );
}

export default App;
