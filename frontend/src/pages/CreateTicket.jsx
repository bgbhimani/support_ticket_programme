import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Send, Type, FileText, AlertTriangle } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

const CreateTicket = () => {
  const [formData, setFormData] = useState({
    subject: '',
    description: '',
    priority: 'medium',
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    // Clear error when user starts typing
    if (errors[e.target.name]) {
      setErrors({
        ...errors,
        [e.target.name]: '',
      });
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.subject.trim()) {
      newErrors.subject = 'Subject is required';
    } else if (formData.subject.trim().length < 5) {
      newErrors.subject = 'Subject must be at least 5 characters';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Description is required';
    } else if (formData.description.trim().length < 10) {
      newErrors.description = 'Description must be at least 10 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setLoading(true);

    try {
      await axios.post('/tickets', {
        subject: formData.subject.trim(),
        description: formData.description.trim(),
        priority: formData.priority,
      });

      toast.success('Ticket created successfully!');
      navigate('/tickets');
    } catch (error) {
      console.error('Error creating ticket:', error);
      const message = error.response?.data?.msg || 'Failed to create ticket';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const priorityOptions = [
    { value: 'low', label: 'Low', description: 'General questions or minor issues' },
    { value: 'medium', label: 'Medium', description: 'Standard issues requiring attention' },
    { value: 'high', label: 'High', description: 'Important issues affecting productivity' },
    { value: 'urgent', label: 'Urgent', description: 'Critical issues requiring immediate attention' },
  ];

  return (
    <div className="create-ticket-container">
      <div className="container">
        <div className="page-header">
          <button 
            onClick={() => navigate(-1)} 
            className="btn btn-outline btn-sm back-button"
          >
            <ArrowLeft className="btn-icon" />
            Back
          </button>
          <div className="page-title-section">
            <h1 className="page-title">Create New Ticket</h1>
            <p className="page-subtitle">
              Describe your issue or request in detail to help us assist you better
            </p>
          </div>
        </div>

        <div className="form-container">
          <form onSubmit={handleSubmit} className="ticket-form">
            <div className="form-section">
              <h2 className="section-title">
                <Type className="section-icon" />
                Ticket Information
              </h2>
              
              <div className="form-group">
                <label className="form-label">
                  Subject <span className="required">*</span>
                </label>
                <input
                  type="text"
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  className={`form-input ${errors.subject ? 'form-input-error' : ''}`}
                  placeholder="Brief summary of your issue or request"
                  maxLength={100}
                />
                {errors.subject && <p className="form-error">{errors.subject}</p>}
                <p className="form-help">
                  {formData.subject.length}/100 characters
                </p>
              </div>

              <div className="form-group">
                <label className="form-label">
                  <AlertTriangle className="form-label-icon" />
                  Priority
                </label>
                <div className="priority-grid">
                  {priorityOptions.map((option) => (
                    <label key={option.value} className="priority-option">
                      <input
                        type="radio"
                        name="priority"
                        value={option.value}
                        checked={formData.priority === option.value}
                        onChange={handleChange}
                        className="priority-radio"
                      />
                      <div className={`priority-card ${formData.priority === option.value ? 'priority-card-selected' : ''} priority-${option.value}`}>
                        <span className="priority-label">{option.label}</span>
                        <span className="priority-description">{option.description}</span>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <div className="form-section">
              <h2 className="section-title">
                <FileText className="section-icon" />
                Description
              </h2>
              
              <div className="form-group">
                <label className="form-label">
                  Detailed Description <span className="required">*</span>
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  className={`form-textarea ${errors.description ? 'form-input-error' : ''}`}
                  placeholder="Please provide a detailed description of your issue, including:&#10;• What you were trying to do&#10;• What went wrong&#10;• Steps to reproduce the issue&#10;• Any error messages you received"
                  rows={8}
                  maxLength={1000}
                />
                {errors.description && <p className="form-error">{errors.description}</p>}
                <p className="form-help">
                  {formData.description.length}/1000 characters
                </p>
              </div>
            </div>

            <div className="form-actions">
              <button
                type="button"
                onClick={() => navigate('/tickets')}
                className="btn btn-secondary"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="btn btn-primary"
              >
                <Send className="btn-icon" />
                {loading ? 'Creating...' : 'Create Ticket'}
              </button>
            </div>
          </form>

          <div className="help-section">
            <div className="help-card">
              <h3 className="help-title">💡 Tips for Better Support</h3>
              <ul className="help-list">
                <li>Be specific and detailed in your description</li>
                <li>Include steps to reproduce the issue</li>
                <li>Mention any error messages or codes</li>
                <li>Specify the urgency level appropriately</li>
                <li>Include relevant screenshots if possible</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .create-ticket-container {
          padding: 2rem 0;
          min-height: calc(100vh - 70px);
        }

        .page-header {
          display: flex;
          align-items: flex-start;
          gap: 1rem;
          margin-bottom: 2rem;
        }

        .back-button {
          flex-shrink: 0;
          margin-top: 0.5rem;
        }

        .btn-icon {
          width: 1rem;
          height: 1rem;
        }

        .page-title-section {
          flex: 1;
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
          line-height: 1.5;
        }

        .form-container {
          display: grid;
          grid-template-columns: 2fr 1fr;
          gap: 2rem;
        }

        .ticket-form {
          display: flex;
          flex-direction: column;
          gap: 2rem;
        }

        .form-section {
          background: white;
          border-radius: 12px;
          padding: 1.5rem;
          box-shadow: 0 1px 3px 0 rgb(0 0 0 / 0.1);
          border: 1px solid #e5e7eb;
        }

        .section-title {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 1.25rem;
          font-weight: 600;
          color: #1f2937;
          margin-bottom: 1.5rem;
          padding-bottom: 0.75rem;
          border-bottom: 2px solid #f3f4f6;
        }

        .section-icon {
          width: 1.25rem;
          height: 1.25rem;
          color: #3b82f6;
        }

        .required {
          color: #ef4444;
        }

        .form-label-icon {
          width: 1rem;
          height: 1rem;
          color: #6b7280;
        }

        .form-help {
          font-size: 0.75rem;
          color: #6b7280;
          margin-top: 0.25rem;
        }

        .form-input-error {
          border-color: #ef4444;
        }

        .priority-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 1rem;
        }

        .priority-option {
          cursor: pointer;
          display: block;
        }

        .priority-radio {
          display: none;
        }

        .priority-card {
          padding: 1rem;
          border: 2px solid #e5e7eb;
          border-radius: 8px;
          background: white;
          transition: all 0.2s ease;
          height: 100%;
          display: flex;
          flex-direction: column;
        }

        .priority-card:hover {
          border-color: #d1d5db;
          background: #f9fafb;
        }

        .priority-card-selected {
          border-color: #3b82f6;
          background: #eff6ff;
        }

        .priority-low.priority-card-selected {
          border-color: #6b7280;
          background: #f9fafb;
        }

        .priority-medium.priority-card-selected {
          border-color: #f59e0b;
          background: #fffbeb;
        }

        .priority-high.priority-card-selected {
          border-color: #ef4444;
          background: #fef2f2;
        }

        .priority-urgent.priority-card-selected {
          border-color: #dc2626;
          background: #fef2f2;
        }

        .priority-label {
          font-weight: 600;
          color: #1f2937;
          margin-bottom: 0.25rem;
          display: block;
        }

        .priority-description {
          font-size: 0.875rem;
          color: #6b7280;
          line-height: 1.4;
        }

        .form-actions {
          display: flex;
          justify-content: flex-end;
          gap: 1rem;
          padding-top: 1rem;
        }

        .help-section {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .help-card {
          background: white;
          border-radius: 12px;
          padding: 1.5rem;
          box-shadow: 0 1px 3px 0 rgb(0 0 0 / 0.1);
          border: 1px solid #e5e7eb;
        }

        .help-title {
          font-size: 1.125rem;
          font-weight: 600;
          color: #1f2937;
          margin-bottom: 1rem;
        }

        .help-list {
          list-style: none;
          padding: 0;
          margin: 0;
        }

        .help-list li {
          padding: 0.5rem 0;
          color: #6b7280;
          font-size: 0.875rem;
          border-bottom: 1px solid #f3f4f6;
          position: relative;
          padding-left: 1.5rem;
        }

        .help-list li:last-child {
          border-bottom: none;
        }

        .help-list li::before {
          content: '•';
          color: #3b82f6;
          position: absolute;
          left: 0;
          font-weight: bold;
        }

        @media (max-width: 768px) {
          .form-container {
            grid-template-columns: 1fr;
            gap: 1.5rem;
          }

          .page-header {
            flex-direction: column;
            gap: 1rem;
          }

          .priority-grid {
            grid-template-columns: 1fr;
          }

          .form-actions {
            flex-direction: column-reverse;
          }

          .create-ticket-container {
            padding: 1rem 0;
          }
        }

        @media (max-width: 480px) {
          .form-section {
            padding: 1rem;
          }

          .help-card {
            padding: 1rem;
          }
        }
      `}</style>
    </div>
  );
};

export default CreateTicket;
