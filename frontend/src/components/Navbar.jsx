import { Link, useLocation } from 'react-router-dom';
import { LogOut, Ticket, BarChart3, Plus, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();

  const navigation = [
    {
      name: 'Dashboard',
      href: '/dashboard',
      icon: BarChart3,
      current: location.pathname === '/dashboard'
    },
    {
      name: 'Tickets',
      href: '/tickets',
      icon: Ticket,
      current: location.pathname === '/tickets'
    },
    {
      name: 'Create Ticket',
      href: '/tickets/create',
      icon: Plus,
      current: location.pathname === '/tickets/create',
      role: 'Reporter'
    }
  ];

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <div className="navbar-brand">
          <Link to="/dashboard" className="brand-link">
            <Ticket className="brand-icon" />
            <span className="brand-text">TicketDesk</span>
          </Link>
        </div>

        <div className="navbar-nav">
          {navigation.map((item) => {
            if (item.role && item.role !== user?.role) return null;
            
            return (
              <Link
                key={item.name}
                to={item.href}
                className={`nav-link ${item.current ? 'nav-link-active' : ''}`}
              >
                <item.icon className="nav-icon" />
                <span className="nav-text">{item.name}</span>
              </Link>
            );
          })}
        </div>

        <div className="navbar-actions">
          <div className="user-info">
            <User className="user-icon" />
            <div className="user-details">
              <span className="user-name">{user?.name}</span>
              <span className="user-role">{user?.role}</span>
            </div>
          </div>
          <button onClick={logout} className="btn btn-outline btn-sm">
            <LogOut className="logout-icon" />
            Logout
          </button>
        </div>
      </div>

      <style jsx>{`
        .navbar {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          z-index: 50;
          background: white;
          border-bottom: 1px solid #e5e7eb;
          box-shadow: 0 1px 3px 0 rgb(0 0 0 / 0.1);
          height: 70px;
        }

        .navbar-container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 1rem;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .navbar-brand {
          display: flex;
          align-items: center;
        }

        .brand-link {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          text-decoration: none;
          color: #1f2937;
          font-weight: 700;
          font-size: 1.25rem;
        }

        .brand-icon {
          width: 2rem;
          height: 2rem;
          color: #3b82f6;
        }

        .brand-text {
          color: #1f2937;
        }

        .navbar-nav {
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .nav-link {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.5rem 1rem;
          border-radius: 0.5rem;
          text-decoration: none;
          color: #6b7280;
          font-weight: 500;
          transition: all 0.2s ease;
        }

        .nav-link:hover {
          background: #f3f4f6;
          color: #374151;
        }

        .nav-link-active {
          background: #dbeafe;
          color: #1d4ed8;
        }

        .nav-icon {
          width: 1.25rem;
          height: 1.25rem;
        }

        .nav-text {
          font-size: 0.875rem;
        }

        .navbar-actions {
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .user-info {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.5rem;
          border-radius: 0.5rem;
          background: #f9fafb;
        }

        .user-icon {
          width: 1.5rem;
          height: 1.5rem;
          color: #6b7280;
        }

        .user-details {
          display: flex;
          flex-direction: column;
        }

        .user-name {
          font-size: 0.875rem;
          font-weight: 600;
          color: #1f2937;
          line-height: 1.2;
        }

        .user-role {
          font-size: 0.75rem;
          color: #6b7280;
          line-height: 1.2;
        }

        .logout-icon {
          width: 1rem;
          height: 1rem;
        }

        @media (max-width: 768px) {
          .navbar-container {
            padding: 0 1rem;
          }

          .nav-text {
            display: none;
          }

          .user-details {
            display: none;
          }

          .navbar-nav {
            gap: 0.5rem;
          }

          .brand-text {
            display: none;
          }
        }
      `}</style>
    </nav>
  );
};

export default Navbar;
