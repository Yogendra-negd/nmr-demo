import { Moon, Sun, LogOut, Stethoscope, Menu } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../redux/hooks';
import { toggleTheme, selectThemeMode } from '../../redux/slices/themeSlice';
import { logout, selectCurrentUser } from '../../redux/slices/authSlice';
import { useNavigate } from 'react-router-dom';
import { APP_NAME } from '../../utils/constants';

interface HeaderProps {
  onToggleSidebar: () => void;
}

/** Top application bar — branding, theme switcher, and session controls. */
export function Header({ onToggleSidebar }: HeaderProps) {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const themeMode = useAppSelector(selectThemeMode);
  const user = useAppSelector(selectCurrentUser);

  const handleLogout = async () => {
    await dispatch(logout());
    navigate('/login', { replace: true });
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-navy-100 bg-white px-4 dark:border-navy-800 dark:bg-navy-900 sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          className="rounded-lg p-2 text-navy-500 hover:bg-navy-50 lg:hidden dark:hover:bg-navy-800"
          onClick={onToggleSidebar}
          aria-label="Toggle navigation"
        >
          <Menu size={20} />
        </button>
        <div className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-navy-700 text-white">
            <Stethoscope size={18} />
          </span>
          <div className="leading-tight">
            <p className="text-sm font-semibold text-navy-900 dark:text-white">{APP_NAME}</p>
            <p className="text-xs text-navy-400">National Medical Commission</p>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-4">
        <button
          type="button"
          onClick={() => dispatch(toggleTheme())}
          className="rounded-lg p-2 text-navy-500 hover:bg-navy-50 dark:text-navy-300 dark:hover:bg-navy-800"
          aria-label="Toggle theme"
          title={themeMode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {themeMode === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        {user && (
          <div className="hidden items-center gap-3 border-l border-navy-100 pl-4 sm:flex dark:border-navy-800">
            <div className="text-right leading-tight">
              <p className="text-sm font-medium text-navy-800 dark:text-white">{user.name}</p>
              <p className="text-xs text-navy-400">{user.role}</p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-lg p-2 text-navy-500 hover:bg-navy-50 dark:text-navy-300 dark:hover:bg-navy-800"
              aria-label="Log out"
              title="Log out"
            >
              <LogOut size={18} />
            </button>
          </div>
        )}
        {user && (
          <button
            type="button"
            onClick={handleLogout}
            className="rounded-lg p-2 text-navy-500 hover:bg-navy-50 sm:hidden dark:text-navy-300 dark:hover:bg-navy-800"
            aria-label="Log out"
          >
            <LogOut size={18} />
          </button>
        )}
      </div>
    </header>
  );
}
