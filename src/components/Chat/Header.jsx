import { FiMenu, FiLogOut } from "react-icons/fi";
import { useAuth } from "../../hooks/useAuth";

const Header = ({ title, onMenuClick, showMenu = true, showLogout = true }) => {
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    if (window.confirm("Are you sure you want to logout?")) {
      await logout();
    }
  };

  return (
    <header className="bg-primary-600 text-white px-4 py-3 shadow-lg">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          {showMenu && (
            <button
              onClick={onMenuClick}
              className="p-2 rounded-lg hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-white"
              aria-label="Toggle menu"
            >
              <FiMenu size={24} />
            </button>
          )}

          <div>
            <h1 className="text-lg font-semibold">{title}</h1>
            {user && (
              <p className="text-xs text-primary-100">@{user.username}</p>
            )}
          </div>
        </div>

        {showLogout && (
          <button
            onClick={handleLogout}
            className="p-2 rounded-lg hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-white"
            aria-label="Logout"
          >
            <FiLogOut size={20} />
          </button>
        )}
      </div>
    </header>
  );
};

export default Header;
