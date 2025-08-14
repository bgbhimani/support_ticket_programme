import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Calendar, User, Tag, MessageSquare, Send, Edit3, Save, X, AlertCircle } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const TicketDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [ticket, setTicket] = useState(null);
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [commenting, setCommenting] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [editingStatus, setEditingStatus] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [statusUpdate, setStatusUpdate] = useState({
    status: '',
    assignedAdmin: '',
    priority: ''
  });

  useEffect(() => {
    fetchTicket();
    if (user?.role === 'Admin') {
      fetchAdmins();
    }
  }, [id, user]);

  const fetchTicket = async () => {
    try {
      const response = await axios.get(`/tickets/${id}`);
      setTicket(response.data);
      setStatusUpdate({
        status: response.data.status,
        assignedAdmin: response.data.assignedAdmin?._id || '',
        priority: response.data.priority
      });
    } catch (error) {
      console.error('Error fetching ticket:', error);
      toast.error('Failed to load ticket details');
      navigate('/tickets');
    } finally {
      setLoading(false);
    }
  };

  const fetchAdmins = async () => {
    try {
      const response = await axios.get('/users/admins');
      setAdmins(response.data);
    } catch (error) {
      console.error('Error fetching admins:', error);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    // Prevent commenting on closed tickets
    if (ticket.status === 'closed') {
      toast.error('Cannot add comments to closed tickets');
      return;
    }

    setCommenting(true);
    try {
      await axios.post(`/tickets/${id}/comments`, {
        message: newComment.trim()
      });
      setNewComment('');
      await fetchTicket(); // Refresh to get the new comment
      toast.success('Comment added successfully');
    } catch (error) {
      console.error('Error adding comment:', error);
      toast.error('Failed to add comment');
    } finally {
      setCommenting(false);
    }
  };

  const handleStatusUpdate = async () => {
    setUpdating(true);
    try {
      await axios.patch(`/tickets/${id}`, statusUpdate);
      await fetchTicket(); // Refresh ticket data
      setEditingStatus(false);
      toast.success('Ticket updated successfully');
    } catch (error) {
      console.error('Error updating ticket:', error);
      toast.error('Failed to update ticket');
    } finally {
      setUpdating(false);
    }
  };

  const getStatusIcon = (status) => {
    const icons = {
      'open': '🟡',
      'in-progress': '🔵', 
      'closed': '🟢'
    };
    return icons[status] || '🟡';
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'low': return 'priority-low';
      case 'medium': return 'priority-medium';
      case 'high': return 'priority-high';
      case 'urgent': return 'priority-urgent';
      default: return 'priority-medium';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'open': return 'status-open';
      case 'in-progress': return 'status-in-progress';
      case 'closed': return 'status-closed';
      default: return 'status-open';
    }
  };

  if (loading) {
    return <div className="loading">Loading ticket details...</div>;
  }

  if (!ticket) {
    return <div className="error">Ticket not found</div>;
  }

  return (
    <div className="ticket-detail-container">
      <div className="container">
        <div className="page-header">
          <button 
            onClick={() => navigate('/tickets')} 
            className="btn btn-outline btn-sm back-button"
          >
            <ArrowLeft className="btn-icon" />
            Back to Tickets
          </button>
        </div>

        <div className="ticket-layout">
          {/* Main Ticket Content */}
          <div className="ticket-main">
            <div className="ticket-header-card">
              <div className="ticket-title-section">
                <h1 className="ticket-title">{ticket.subject}</h1>
                <div className="ticket-badges">
                  <span className={`status-badge ${getStatusColor(ticket.status)}`}>
                    {getStatusIcon(ticket.status)} {ticket.status.replace('-', ' ')}
                  </span>
                  <span className={`priority-badge ${getPriorityColor(ticket.priority)}`}>
                    {ticket.priority}
                  </span>
                </div>
              </div>

              <div className="ticket-meta-grid">
                <div className="meta-item">
                  <Calendar className="meta-icon" />
                  <div className="meta-content">
                    <span className="meta-label">Created</span>
                    <span className="meta-value">
                      {new Date(ticket.createdAt).toLocaleDateString('en-US', {
                        month: 'long',
                        day: 'numeric',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </span>
                  </div>
                </div>

                <div className="meta-item">
                  <User className="meta-icon" />
                  <div className="meta-content">
                    <span className="meta-label">Reporter</span>
                    <span className="meta-value">{ticket.reporter.name}</span>
                  </div>
                </div>

                {ticket.assignedAdmin && (
                  <div className="meta-item">
                    <User className="meta-icon" />
                    <div className="meta-content">
                      <span className="meta-label">Assigned To</span>
                      <span className="meta-value">{ticket.assignedAdmin.name}</span>
                    </div>
                  </div>
                )}

                <div className="meta-item">
                  <Tag className="meta-icon" />
                  <div className="meta-content">
                    <span className="meta-label">Ticket ID</span>
                    <span className="meta-value">#{ticket._id.slice(-8).toUpperCase()}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="ticket-description-card">
              <h3 className="section-title">Description</h3>
              <div className="description-content">
                {ticket.description.split('\n').map((paragraph, index) => (
                  <p key={index} className="description-paragraph">
                    {paragraph}
                  </p>
                ))}
              </div>
            </div>

            {/* Comments Section */}
            <div className="comments-section">
              <h3 className="section-title">
                <MessageSquare className="section-icon" />
                Comments ({ticket.comments?.length || 0})
              </h3>

              {/* Add Comment Form */}
              {ticket.status !== 'closed' ? (
                <form onSubmit={handleAddComment} className="comment-form">
                  <div className="comment-input-container">
                    <textarea
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      placeholder="Add a comment..."
                      className="comment-input"
                      rows={3}
                    />
                    <button
                      type="submit"
                      disabled={commenting || !newComment.trim()}
                      className="btn btn-primary btn-sm comment-submit"
                    >
                      <Send className="btn-icon" />
                      {commenting ? 'Adding...' : 'Add Comment'}
                    </button>
                  </div>
                </form>
              ) : (
                <div className="comment-disabled-notice">
                  <div className="notice-content">
                    <AlertCircle className="notice-icon" />
                    <div className="notice-text">
                      <span className="notice-title">Comments Disabled</span>
                      <span className="notice-message">
                        This ticket is closed. Comments can no longer be added.
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Comments List */}
              <div className="comments-list">
                {ticket.comments && ticket.comments.length > 0 ? (
                  ticket.comments.map((comment, index) => (
                    <div key={index} className="comment-item">
                      <div className="comment-header">
                        <div className="comment-author">
                          <User className="author-icon" />
                          <span className="author-name">{comment.author.name}</span>
                        </div>
                        <span className="comment-date">
                          {new Date(comment.createdAt).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </span>
                      </div>
                      <div className="comment-message">
                        {comment.message.split('\n').map((line, lineIndex) => (
                          <p key={lineIndex}>{line}</p>
                        ))}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="no-comments">
                    <MessageSquare className="no-comments-icon" />
                    <p className="no-comments-text">No comments yet</p>
                    <p className="no-comments-subtext">Be the first to add a comment</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar - Admin Controls */}
          {user?.role === 'Admin' && (
            <div className="ticket-sidebar">
              <div className="admin-controls-card">
                <div className="card-header-with-action">
                  <h3 className="card-title">Admin Controls</h3>
                  {!editingStatus ? (
                    <button
                      onClick={() => setEditingStatus(true)}
                      className="btn btn-outline btn-sm"
                    >
                      <Edit3 className="btn-icon" />
                      Edit
                    </button>
                  ) : (
                    <div className="edit-actions">
                      <button
                        onClick={handleStatusUpdate}
                        disabled={updating}
                        className="btn btn-success btn-sm"
                      >
                        <Save className="btn-icon" />
                        {updating ? 'Saving...' : 'Save'}
                      </button>
                      <button
                        onClick={() => {
                          setEditingStatus(false);
                          setStatusUpdate({
                            status: ticket.status,
                            assignedAdmin: ticket.assignedAdmin?._id || '',
                            priority: ticket.priority
                          });
                        }}
                        className="btn btn-outline btn-sm"
                      >
                        <X className="btn-icon" />
                        Cancel
                      </button>
                    </div>
                  )}
                </div>

                <div className="admin-form">
                  <div className="form-group">
                    <label className="form-label">Status</label>
                    {editingStatus ? (
                      <select
                        value={statusUpdate.status}
                        onChange={(e) => setStatusUpdate({ ...statusUpdate, status: e.target.value })}
                        className="form-select"
                      >
                        <option value="open">Open</option>
                        <option value="in-progress">In Progress</option>
                        <option value="closed">Closed</option>
                      </select>
                    ) : (
                      <div className="current-value">
                        <span className={`status-badge ${getStatusColor(ticket.status)}`}>
                          {getStatusIcon(ticket.status)} {ticket.status.replace('-', ' ')}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="form-group">
                    <label className="form-label">Priority</label>
                    {editingStatus ? (
                      <select
                        value={statusUpdate.priority}
                        onChange={(e) => setStatusUpdate({ ...statusUpdate, priority: e.target.value })}
                        className="form-select"
                      >
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                        <option value="urgent">Urgent</option>
                      </select>
                    ) : (
                      <div className="current-value">
                        <span className={`priority-badge ${getPriorityColor(ticket.priority)}`}>
                          {ticket.priority}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="form-group">
                    <label className="form-label">Assigned Admin</label>
                    {editingStatus ? (
                      <select
                        value={statusUpdate.assignedAdmin}
                        onChange={(e) => setStatusUpdate({ ...statusUpdate, assignedAdmin: e.target.value })}
                        className="form-select"
                      >
                        <option value="">Unassigned</option>
                        {admins.map((admin) => (
                          <option key={admin._id} value={admin._id}>
                            {admin.name}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <div className="current-value">
                        {ticket.assignedAdmin ? ticket.assignedAdmin.name : 'Unassigned'}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <style jsx>{`
        .ticket-detail-container {
          padding: 2rem 0;
          min-height: calc(100vh - 70px);
        }

        .page-header {
          margin-bottom: 2rem;
        }

        .back-button {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
        }

        .btn-icon {
          width: 1rem;
          height: 1rem;
        }

        .ticket-layout {
          display: grid;
          grid-template-columns: 1fr 350px;
          gap: 2rem;
        }

        .ticket-main {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .ticket-header-card,
        .ticket-description-card,
        .comments-section,
        .admin-controls-card {
          background: white;
          border-radius: 12px;
          padding: 1.5rem;
          box-shadow: 0 1px 3px 0 rgb(0 0 0 / 0.1);
          border: 1px solid #e5e7eb;
        }

        .ticket-title-section {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 1rem;
          margin-bottom: 1.5rem;
          padding-bottom: 1rem;
          border-bottom: 2px solid #f3f4f6;
        }

        .ticket-title {
          font-size: 1.75rem;
          font-weight: 700;
          color: #1f2937;
          margin: 0;
          flex: 1;
          line-height: 1.3;
        }

        .ticket-badges {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
          flex-shrink: 0;
        }

        .ticket-meta-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 1.5rem;
        }

        .meta-item {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }

        .meta-icon {
          width: 1.25rem;
          height: 1.25rem;
          color: #6b7280;
          flex-shrink: 0;
        }

        .meta-content {
          display: flex;
          flex-direction: column;
        }

        .meta-label {
          font-size: 0.75rem;
          font-weight: 600;
          color: #9ca3af;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .meta-value {
          font-size: 0.875rem;
          font-weight: 500;
          color: #1f2937;
        }

        .section-title {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 1.125rem;
          font-weight: 600;
          color: #1f2937;
          margin-bottom: 1rem;
        }

        .section-icon {
          width: 1.125rem;
          height: 1.125rem;
          color: #3b82f6;
        }

        .description-content {
          line-height: 1.6;
        }

        .description-paragraph {
          color: #374151;
          margin-bottom: 1rem;
        }

        .description-paragraph:last-child {
          margin-bottom: 0;
        }

        .comment-form {
          margin-bottom: 1.5rem;
        }

        .comment-input-container {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .comment-input {
          resize: vertical;
          min-height: 80px;
        }

        .comment-submit {
          align-self: flex-end;
        }

        .comment-disabled-notice {
          margin-bottom: 1.5rem;
        }

        .notice-content {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 1rem;
          background: #fef3c7;
          border: 1px solid #f59e0b;
          border-radius: 8px;
        }

        .notice-icon {
          width: 1.25rem;
          height: 1.25rem;
          color: #d97706;
          flex-shrink: 0;
        }

        .notice-text {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
        }

        .notice-title {
          font-weight: 600;
          color: #92400e;
          font-size: 0.875rem;
        }

        .notice-message {
          color: #b45309;
          font-size: 0.8rem;
        }

        .comments-list {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .comment-item {
          border: 1px solid #e5e7eb;
          border-radius: 8px;
          padding: 1rem;
          background: #fafbfc;
        }

        .comment-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 0.75rem;
        }

        .comment-author {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .author-icon {
          width: 1rem;
          height: 1rem;
          color: #6b7280;
        }

        .author-name {
          font-weight: 600;
          color: #1f2937;
          font-size: 0.875rem;
        }

        .comment-date {
          font-size: 0.75rem;
          color: #9ca3af;
        }

        .comment-message {
          color: #374151;
          line-height: 1.5;
        }

        .comment-message p {
          margin-bottom: 0.5rem;
        }

        .comment-message p:last-child {
          margin-bottom: 0;
        }

        .no-comments {
          text-align: center;
          padding: 2rem;
          color: #9ca3af;
        }

        .no-comments-icon {
          width: 2rem;
          height: 2rem;
          margin: 0 auto 1rem;
        }

        .no-comments-text {
          font-weight: 600;
          margin-bottom: 0.25rem;
        }

        .no-comments-subtext {
          font-size: 0.875rem;
        }

        .ticket-sidebar {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .card-header-with-action {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1rem;
          padding-bottom: 0.75rem;
          border-bottom: 2px solid #f3f4f6;
        }

        .card-title {
          font-size: 1.125rem;
          font-weight: 600;
          color: #1f2937;
          margin: 0;
        }

        .edit-actions {
          display: flex;
          gap: 0.5rem;
        }

        .admin-form {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .current-value {
          padding: 0.5rem 0;
        }

        .error {
          text-align: center;
          padding: 2rem;
          color: #ef4444;
          font-size: 1.125rem;
        }

        @media (max-width: 1024px) {
          .ticket-layout {
            grid-template-columns: 1fr;
            gap: 1.5rem;
          }

          .ticket-sidebar {
            order: -1;
          }
        }

        @media (max-width: 768px) {
          .ticket-title-section {
            flex-direction: column;
            align-items: stretch;
            gap: 1rem;
          }

          .ticket-badges {
            flex-direction: row;
            align-self: flex-start;
          }

          .ticket-meta-grid {
            grid-template-columns: 1fr;
            gap: 1rem;
          }

          .comment-input-container {
            gap: 0.75rem;
          }

          .comment-submit {
            align-self: stretch;
          }

          .edit-actions {
            flex-direction: column;
            gap: 0.25rem;
          }
        }

        @media (max-width: 480px) {
          .ticket-detail-container {
            padding: 1rem 0;
          }

          .ticket-header-card,
          .ticket-description-card,
          .comments-section,
          .admin-controls-card {
            padding: 1rem;
          }

          .card-header-with-action {
            flex-direction: column;
            align-items: stretch;
            gap: 0.75rem;
          }
        }
      `}</style>
    </div>
  );
};

export default TicketDetail;
