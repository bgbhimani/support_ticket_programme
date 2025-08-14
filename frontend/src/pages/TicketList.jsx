import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, Filter, Plus, Eye, Calendar, User, Tag, Clock, CheckCircle, AlertCircle } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const TicketList = () => {
  const { user } = useAuth();
  const [tickets, setTickets] = useState([]);
  const [filteredTickets, setFilteredTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');

  useEffect(() => {
    fetchTickets();
  }, []);

  useEffect(() => {
    filterTickets();
  }, [tickets, searchTerm, statusFilter, priorityFilter]);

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

  const filterTickets = () => {
    let filtered = tickets;

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(ticket =>
        ticket.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
        ticket.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(ticket => ticket.status === statusFilter);
    }

    // Priority filter
    if (priorityFilter !== 'all') {
      filtered = filtered.filter(ticket => ticket.priority === priorityFilter);
    }

    setFilteredTickets(filtered);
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
        return <Clock className="status-icon" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'open':
        return 'status-open';
      case 'in-progress':
        return 'status-in-progress';
      case 'closed':
        return 'status-closed';
      default:
        return 'status-open';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'low':
        return 'priority-low';
      case 'medium':
        return 'priority-medium';
      case 'high':
        return 'priority-high';
      case 'urgent':
        return 'priority-urgent';
      default:
        return 'priority-medium';
    }
  };

  if (loading) {
    return <div className="loading">Loading tickets...</div>;
  }

  return (
    <div className="tickets-container">
      <div className="container">
        <div className="page-header">
          <div className="page-title-section">
            <h1 className="page-title">
              {user?.role === 'Admin' ? 'All Tickets' : 'My Tickets'}
            </h1>
            <p className="page-subtitle">
              {user?.role === 'Admin' 
                ? 'Manage and respond to all support tickets'
                : 'View and track your submitted tickets'
              }
            </p>
          </div>
          <div className="page-actions">
            {user?.role !== 'Admin' && (
              <Link to="/tickets/create" className="btn btn-primary">
                <Plus className="btn-icon" />
                Create Ticket
              </Link>
            )}
          </div>
        </div>

        {/* Filters and Search */}
        <div className="filters-section">
          <div className="search-box">
            <Search className="search-icon" />
            <input
              type="text"
              placeholder="Search tickets..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>
          
          <div className="filters">
            <div className="filter-group">
              <Filter className="filter-icon" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="filter-select"
              >
                <option value="all">All Status</option>
                <option value="open">Open</option>
                <option value="in-progress">In Progress</option>
                <option value="closed">Closed</option>
              </select>
            </div>

            <div className="filter-group">
              <Tag className="filter-icon" />
              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="filter-select"
              >
                <option value="all">All Priority</option>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
          </div>
        </div>

        {/* Results Summary */}
        <div className="results-summary">
          <p className="results-text">
            Showing {filteredTickets.length} of {tickets.length} tickets
          </p>
        </div>

        {/* Tickets List */}
        <div className="tickets-list">
          {filteredTickets.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">
                <Eye size={48} />
              </div>
              <h3 className="empty-title">No tickets found</h3>
              <p className="empty-description">
                {searchTerm || statusFilter !== 'all' || priorityFilter !== 'all'
                  ? 'Try adjusting your search criteria'
                  : user?.role === 'Admin'
                  ? 'No tickets have been submitted yet'
                  : 'You haven\'t created any tickets yet'
                }
              </p>
              {user?.role !== 'Admin' && !searchTerm && statusFilter === 'all' && priorityFilter === 'all' && (
                <Link to="/tickets/create" className="btn btn-primary">
                  <Plus className="btn-icon" />
                  Create Your First Ticket
                </Link>
              )}
            </div>
          ) : (
            <div className="tickets-grid">
              {filteredTickets.map((ticket) => (
                <div key={ticket._id} className="ticket-card">
                  <div className="ticket-header">
                    <div className="ticket-title-section">
                      <h3 className="ticket-title">{ticket.subject}</h3>
                      <div className="ticket-badges">
                        <span className={`status-badge ${getStatusColor(ticket.status)}`}>
                          {getStatusIcon(ticket.status)}
                          {ticket.status.replace('-', ' ')}
                        </span>
                        <span className={`priority-badge ${getPriorityColor(ticket.priority)}`}>
                          {ticket.priority}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="ticket-body">
                    <p className="ticket-description">
                      {ticket.description.length > 120
                        ? `${ticket.description.substring(0, 120)}...`
                        : ticket.description}
                    </p>

                    <div className="ticket-meta">
                      <div className="meta-item">
                        <Calendar className="meta-icon" />
                        <span className="meta-text">
                          {new Date(ticket.createdAt).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric'
                          })}
                        </span>
                      </div>
                      
                      {user?.role === 'Admin' && (
                        <div className="meta-item">
                          <User className="meta-icon" />
                          <span className="meta-text">
                            {ticket.reporter.name}
                          </span>
                        </div>
                      )}

                      {ticket.assignedAdmin && (
                        <div className="meta-item">
                          <User className="meta-icon" />
                          <span className="meta-text">
                            Assigned to: {ticket.assignedAdmin.name}
                          </span>
                        </div>
                      )}

                      {ticket.comments && ticket.comments.length > 0 && (
                        <div className="meta-item">
                          <span className="comments-count">
                            {ticket.comments.length} comment{ticket.comments.length !== 1 ? 's' : ''}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="ticket-footer">
                    <Link 
                      to={`/tickets/${ticket._id}`} 
                      className="btn btn-outline btn-sm"
                    >
                      <Eye className="btn-icon" />
                      View Details
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <style jsx>{`
        .tickets-container {
          padding: 2rem 0;
          min-height: calc(100vh - 70px);
        }

        .page-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2rem;
        }

        .page-title {
          font-size: 2rem;
          font-weight: 700;
          color: #1f2937;
          margin-bottom: 0.5rem;
        }

        .page-subtitle {
          color: #6b7280;
          font-size: 1rem;
        }

        .btn-icon {
          width: 1rem;
          height: 1rem;
        }

        .filters-section {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 1rem;
          margin-bottom: 1rem;
          padding: 1.5rem;
          background: white;
          border-radius: 12px;
          box-shadow: 0 1px 3px 0 rgb(0 0 0 / 0.1);
          border: 1px solid #e5e7eb;
        }

        .search-box {
          position: relative;
          flex: 1;
          max-width: 400px;
        }

        .search-icon {
          position: absolute;
          left: 1rem;
          top: 50%;
          transform: translateY(-50%);
          width: 1rem;
          height: 1rem;
          color: #9ca3af;
        }

        .search-input {
          width: 100%;
          padding: 0.75rem 1rem 0.75rem 2.5rem;
          border: 1px solid #d1d5db;
          border-radius: 8px;
          font-size: 0.875rem;
          background: #f9fafb;
        }

        .search-input:focus {
          outline: none;
          border-color: #3b82f6;
          background: white;
        }

        .filters {
          display: flex;
          gap: 1rem;
        }

        .filter-group {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .filter-icon {
          width: 1rem;
          height: 1rem;
          color: #6b7280;
        }

        .filter-select {
          padding: 0.5rem 0.75rem;
          border: 1px solid #d1d5db;
          border-radius: 8px;
          font-size: 0.875rem;
          background: white;
          color: #374151;
        }

        .filter-select:focus {
          outline: none;
          border-color: #3b82f6;
        }

        .results-summary {
          margin-bottom: 1.5rem;
        }

        .results-text {
          color: #6b7280;
          font-size: 0.875rem;
        }

        .tickets-list {
          margin-bottom: 2rem;
        }

        .empty-state {
          text-align: center;
          padding: 4rem 2rem;
          background: white;
          border-radius: 12px;
          box-shadow: 0 1px 3px 0 rgb(0 0 0 / 0.1);
          border: 1px solid #e5e7eb;
        }

        .empty-icon {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 80px;
          height: 80px;
          background: #f3f4f6;
          border-radius: 50%;
          color: #9ca3af;
          margin-bottom: 1.5rem;
        }

        .empty-title {
          font-size: 1.5rem;
          font-weight: 600;
          color: #1f2937;
          margin-bottom: 0.5rem;
        }

        .empty-description {
          color: #6b7280;
          margin-bottom: 2rem;
          max-width: 400px;
          margin-left: auto;
          margin-right: auto;
        }

        .tickets-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
          gap: 1.5rem;
        }

        .ticket-card {
          background: white;
          border-radius: 12px;
          box-shadow: 0 1px 3px 0 rgb(0 0 0 / 0.1);
          border: 1px solid #e5e7eb;
          overflow: hidden;
          transition: all 0.2s ease;
        }

        .ticket-card:hover {
          box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1);
          border-color: #d1d5db;
        }

        .ticket-header {
          padding: 1.5rem 1.5rem 0;
        }

        .ticket-title-section {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 1rem;
        }

        .ticket-title {
          font-size: 1.125rem;
          font-weight: 600;
          color: #1f2937;
          margin: 0;
          flex: 1;
          line-height: 1.4;
        }

        .ticket-badges {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
          flex-shrink: 0;
        }

        .status-icon {
          width: 0.75rem;
          height: 0.75rem;
        }

        .ticket-body {
          padding: 1rem 1.5rem;
        }

        .ticket-description {
          color: #6b7280;
          font-size: 0.875rem;
          line-height: 1.5;
          margin-bottom: 1rem;
        }

        .ticket-meta {
          display: flex;
          flex-wrap: wrap;
          gap: 1rem;
        }

        .meta-item {
          display: flex;
          align-items: center;
          gap: 0.25rem;
        }

        .meta-icon {
          width: 0.875rem;
          height: 0.875rem;
          color: #9ca3af;
        }

        .meta-text {
          font-size: 0.75rem;
          color: #6b7280;
          font-weight: 500;
        }

        .comments-count {
          font-size: 0.75rem;
          color: #3b82f6;
          font-weight: 500;
        }

        .ticket-footer {
          padding: 0 1.5rem 1.5rem;
          display: flex;
          justify-content: flex-end;
        }

        @media (max-width: 768px) {
          .page-header {
            flex-direction: column;
            align-items: stretch;
            gap: 1rem;
          }

          .filters-section {
            flex-direction: column;
            align-items: stretch;
            gap: 1rem;
          }

          .filters {
            justify-content: space-between;
          }

          .tickets-grid {
            grid-template-columns: 1fr;
          }

          .ticket-title-section {
            flex-direction: column;
            gap: 1rem;
          }

          .ticket-badges {
            flex-direction: row;
            align-self: flex-start;
          }
        }

        @media (max-width: 480px) {
          .tickets-container {
            padding: 1rem 0;
          }

          .filters-section {
            padding: 1rem;
          }

          .ticket-card {
            margin: 0 -0.5rem;
          }

          .filters {
            flex-direction: column;
            gap: 0.5rem;
          }
        }
      `}</style>
    </div>
  );
};

export default TicketList;
