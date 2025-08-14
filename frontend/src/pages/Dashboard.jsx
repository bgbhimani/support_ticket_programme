import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Ticket, Clock, CheckCircle, AlertCircle, Eye } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
  const { user } = useAuth();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTickets();
  }, []);

  const fetchTickets = async () => {
    try {
      const response = await axios.get('/tickets');
      setTickets(response.data);
    } catch (error) {
      console.error('Error fetching tickets:', error);
      toast.error('Failed to load tickets');
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'open':
        return <Clock className="status-icon" />;
      case 'in-progress':
        return <AlertCircle className="status-icon" />;
      case 'closed':
        return <CheckCircle className="status-icon" />;
      default:
        return <Ticket className="status-icon" />;
    }
  };

  const recentTickets = tickets.slice(0, 5);
  const openTickets = tickets.filter(ticket => ticket.status === 'open').length;
  const inProgressTickets = tickets.filter(ticket => ticket.status === 'in-progress').length;
  const closedTickets = tickets.filter(ticket => ticket.status === 'closed').length;

  const statCards = [
    {
      title: 'Total Tickets',
      value: tickets.length,
      icon: Ticket,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50'
    },
    {
      title: 'Open',
      value: openTickets,
      icon: Clock,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-50'
    },
    {
      title: 'In Progress',
      value: inProgressTickets,
      icon: AlertCircle,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50'
    },
    {
      title: 'Closed',
      value: closedTickets,
      icon: CheckCircle,
      color: 'text-green-600',
      bgColor: 'bg-green-50'
    },
  ];

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  return (
    <div className="dashboard-container">
      <div className="container">
        <div className="dashboard-header">
          <div>
            <h1 className="dashboard-title">Welcome back, {user?.name}!</h1>
            <p className="dashboard-subtitle">
              Here's an overview of your tickets and recent activity
            </p>
          </div>
          <div className="dashboard-actions">
            <Link to="/tickets/create" className="btn btn-primary">
              <Plus className="btn-icon" />
              Create Ticket
            </Link>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="stats-grid">
          {statCards.map((card, index) => (
            <div key={index} className="stat-card">
              <div className="stat-card-content">
                <div className="stat-info">
                  <p className="stat-title">{card.title}</p>
                  <p className="stat-value">{card.value}</p>
                </div>
                <div className={`stat-icon-container ${card.bgColor}`}>
                  <card.icon className={`stat-icon ${card.color}`} />
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="content-grid">
          {/* Recent Tickets */}
          <div className="recent-tickets-section">
            <div className="card">
              <div className="card-header">
                <h3 className="card-title">Recent Tickets</h3>
                <Link to="/tickets" className="view-all-link">
                  View All
                </Link>
              </div>
              <div className="card-body">
                {recentTickets.length === 0 ? (
                  <div className="empty-state">
                    <Ticket className="empty-icon" />
                    <p className="empty-text">No tickets found</p>
                    <p className="empty-subtext">
                      Create your first ticket to get started
                    </p>
                    <Link to="/tickets/create" className="btn btn-primary btn-sm">
                      <Plus className="btn-icon" />
                      Create Ticket
                    </Link>
                  </div>
                ) : (
                  <div className="tickets-list">
                    {recentTickets.map((ticket) => (
                      <div key={ticket._id} className="ticket-item">
                        <div className="ticket-info">
                          <div className="ticket-header">
                            <h4 className="ticket-subject">{ticket.subject}</h4>
                            <div className="ticket-badges">
                              <span className={`status-badge status-${ticket.status}`}>
                                {getStatusIcon(ticket.status)}
                                {ticket.status.replace('-', ' ')}
                              </span>
                              <span className={`priority-badge priority-${ticket.priority}`}>
                                {ticket.priority}
                              </span>
                            </div>
                          </div>
                          <p className="ticket-description">
                            {ticket.description.length > 100
                              ? `${ticket.description.substring(0, 100)}...`
                              : ticket.description}
                          </p>
                          <div className="ticket-meta">
                            <span className="ticket-date">
                              {new Date(ticket.createdAt).toLocaleDateString()}
                            </span>
                            {ticket.assignedAdmin && (
                              <span className="ticket-assigned">
                                Assigned to: {ticket.assignedAdmin.name}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="ticket-actions">
                          <Link
                            to={`/tickets/${ticket._id}`}
                            className="btn btn-outline btn-sm"
                          >
                            <Eye className="btn-icon" />
                            View
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="quick-actions-section">
            <div className="card">
              <div className="card-header">
                <h3 className="card-title">Quick Actions</h3>
              </div>
              <div className="card-body">
                <div className="quick-actions-grid">
                  <Link to="/tickets/create" className="quick-action-item">
                    <div className="quick-action-icon bg-blue-50">
                      <Plus className="text-blue-600" />
                    </div>
                    <div className="quick-action-content">
                      <h4 className="quick-action-title">Create Ticket</h4>
                      <p className="quick-action-description">
                        Report a new issue or request
                      </p>
                    </div>
                  </Link>

                  <Link to="/tickets" className="quick-action-item">
                    <div className="quick-action-icon bg-green-50">
                      <Ticket className="text-green-600" />
                    </div>
                    <div className="quick-action-content">
                      <h4 className="quick-action-title">View All Tickets</h4>
                      <p className="quick-action-description">
                        Browse all your submitted tickets
                      </p>
                    </div>
                  </Link>
                </div>
              </div>
            </div>

            {/* Ticket Status Summary */}
            <div className="card">
              <div className="card-header">
                <h3 className="card-title">Ticket Summary</h3>
              </div>
              <div className="card-body">
                <div className="summary-list">
                  <div className="summary-item">
                    <div className="summary-icon bg-yellow-50">
                      <Clock className="text-yellow-600" />
                    </div>
                    <div className="summary-content">
                      <span className="summary-label">Open Tickets</span>
                      <span className="summary-value">{openTickets}</span>
                    </div>
                  </div>

                  <div className="summary-item">
                    <div className="summary-icon bg-blue-50">
                      <AlertCircle className="text-blue-600" />
                    </div>
                    <div className="summary-content">
                      <span className="summary-label">In Progress</span>
                      <span className="summary-value">{inProgressTickets}</span>
                    </div>
                  </div>

                  <div className="summary-item">
                    <div className="summary-icon bg-green-50">
                      <CheckCircle className="text-green-600" />
                    </div>
                    <div className="summary-content">
                      <span className="summary-label">Resolved</span>
                      <span className="summary-value">{closedTickets}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .dashboard-container {
          padding: 2rem 0;
          min-height: calc(100vh - 70px);
        }

        .dashboard-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2rem;
        }

        .dashboard-title {
          font-size: 2rem;
          font-weight: 700;
          color: #1f2937;
          margin-bottom: 0.5rem;
        }

        .dashboard-subtitle {
          color: #6b7280;
          font-size: 1rem;
        }

        .dashboard-actions {
          display: flex;
          gap: 1rem;
        }

        .btn-icon {
          width: 1rem;
          height: 1rem;
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 1.5rem;
          margin-bottom: 2rem;
        }

        .stat-card {
          background: white;
          border-radius: 12px;
          padding: 1.5rem;
          box-shadow: 0 1px 3px 0 rgb(0 0 0 / 0.1);
          border: 1px solid #e5e7eb;
        }

        .stat-card-content {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .stat-info {
          flex: 1;
        }

        .stat-title {
          font-size: 0.875rem;
          font-weight: 500;
          color: #6b7280;
          margin-bottom: 0.5rem;
        }

        .stat-value {
          font-size: 2rem;
          font-weight: 700;
          color: #1f2937;
        }

        .stat-icon-container {
          width: 3rem;
          height: 3rem;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .stat-icon {
          width: 1.5rem;
          height: 1.5rem;
        }

        .content-grid {
          display: grid;
          grid-template-columns: 2fr 1fr;
          gap: 2rem;
        }

        .view-all-link {
          color: #3b82f6;
          text-decoration: none;
          font-weight: 500;
          font-size: 0.875rem;
        }

        .view-all-link:hover {
          color: #1d4ed8;
        }

        .empty-state {
          text-align: center;
          padding: 3rem 1rem;
        }

        .empty-icon {
          width: 3rem;
          height: 3rem;
          color: #9ca3af;
          margin: 0 auto 1rem;
        }

        .empty-text {
          font-size: 1.125rem;
          font-weight: 600;
          color: #374151;
          margin-bottom: 0.5rem;
        }

        .empty-subtext {
          color: #6b7280;
          margin-bottom: 1.5rem;
        }

        .tickets-list {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .ticket-item {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          padding: 1rem;
          border: 1px solid #e5e7eb;
          border-radius: 8px;
          background: #fafbfc;
        }

        .ticket-info {
          flex: 1;
        }

        .ticket-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 0.5rem;
        }

        .ticket-subject {
          font-size: 1rem;
          font-weight: 600;
          color: #1f2937;
          margin: 0;
        }

        .ticket-badges {
          display: flex;
          gap: 0.5rem;
          flex-shrink: 0;
          margin-left: 1rem;
        }

        .status-icon {
          width: 0.75rem;
          height: 0.75rem;
        }

        .ticket-description {
          color: #6b7280;
          font-size: 0.875rem;
          margin-bottom: 0.75rem;
          line-height: 1.5;
        }

        .ticket-meta {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 0.75rem;
          color: #9ca3af;
        }

        .ticket-date,
        .ticket-assigned {
          font-weight: 500;
        }

        .ticket-actions {
          margin-left: 1rem;
        }

        .quick-actions-grid {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .quick-action-item {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 1rem;
          border: 1px solid #e5e7eb;
          border-radius: 8px;
          text-decoration: none;
          color: inherit;
          transition: all 0.2s ease;
        }

        .quick-action-item:hover {
          background: #f9fafb;
          border-color: #d1d5db;
        }

        .quick-action-icon {
          width: 2.5rem;
          height: 2.5rem;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .quick-action-icon svg {
          width: 1.25rem;
          height: 1.25rem;
        }

        .quick-action-content {
          flex: 1;
        }

        .quick-action-title {
          font-size: 0.875rem;
          font-weight: 600;
          color: #1f2937;
          margin: 0 0 0.25rem;
        }

        .quick-action-description {
          font-size: 0.75rem;
          color: #6b7280;
          margin: 0;
        }

        .summary-list {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .summary-item {
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .summary-icon {
          width: 2rem;
          height: 2rem;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .summary-icon svg {
          width: 1rem;
          height: 1rem;
        }

        .summary-content {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex: 1;
        }

        .summary-label {
          font-size: 0.875rem;
          font-weight: 500;
          color: #374151;
        }

        .summary-value {
          font-size: 1.125rem;
          font-weight: 700;
          color: #1f2937;
        }

        @media (max-width: 768px) {
          .dashboard-header {
            flex-direction: column;
            align-items: stretch;
            gap: 1rem;
          }

          .stats-grid {
            grid-template-columns: repeat(2, 1fr);
          }

          .content-grid {
            grid-template-columns: 1fr;
            gap: 1.5rem;
          }

          .ticket-header {
            flex-direction: column;
            align-items: stretch;
            gap: 0.5rem;
          }

          .ticket-badges {
            margin-left: 0;
          }

          .ticket-item {
            flex-direction: column;
            gap: 1rem;
          }

          .ticket-actions {
            margin-left: 0;
            align-self: flex-end;
          }
        }

        @media (max-width: 480px) {
          .stats-grid {
            grid-template-columns: 1fr;
          }

          .dashboard-container {
            padding: 1rem 0;
          }
        }
      `}</style>
    </div>
  );
};

export default Dashboard;
