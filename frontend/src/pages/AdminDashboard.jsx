import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import { Ticket, Clock, AlertCircle, CheckCircle, TrendingUp } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      const response = await axios.get('/tickets/stats');
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
      toast.error('Failed to load dashboard statistics');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  if (!stats) {
    return <div className="error">Failed to load dashboard data</div>;
  }

  const statusData = [
    { name: 'Open', value: stats.openTickets, color: '#f59e0b' },
    { name: 'In Progress', value: stats.inProgressTickets, color: '#3b82f6' },
    { name: 'Closed', value: stats.closedTickets, color: '#10b981' },
  ];

  const priorityData = [
    { name: 'Low', value: stats.priorityStats.low, color: '#6b7280' },
    { name: 'Medium', value: stats.priorityStats.medium, color: '#f59e0b' },
    { name: 'High', value: stats.priorityStats.high, color: '#ef4444' },
    { name: 'Urgent', value: stats.priorityStats.urgent, color: '#dc2626' },
  ];

  const statCards = [
    {
      title: 'Total Tickets',
      value: stats.totalTickets,
      icon: Ticket,
      color: 'bg-blue-500',
      textColor: 'text-blue-600'
    },
    {
      title: 'Open Tickets',
      value: stats.openTickets,
      icon: Clock,
      color: 'bg-yellow-500',
      textColor: 'text-yellow-600'
    },
    {
      title: 'In Progress',
      value: stats.inProgressTickets,
      icon: AlertCircle,
      color: 'bg-blue-500',
      textColor: 'text-blue-600'
    },
    {
      title: 'Resolved This Month',
      value: stats.ticketsSolvedThisMonth,
      icon: CheckCircle,
      color: 'bg-green-500',
      textColor: 'text-green-600'
    },
  ];

  return (
    <div className="dashboard-container">
      <div className="container">
        <div className="dashboard-header">
          <div>
            <h1 className="dashboard-title">Admin Dashboard</h1>
            <p className="dashboard-subtitle">
              Overview of ticket management and system statistics
            </p>
          </div>
          <div className="dashboard-actions">
            <button 
              onClick={fetchDashboardStats}
              className="btn btn-outline btn-sm"
              disabled={loading}
            >
              <TrendingUp className="btn-icon" />
              Refresh Data
            </button>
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
                <div className={`stat-icon ${card.textColor}`}>
                  <card.icon size={24} />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Charts Section */}
        <div className="charts-grid">
          {/* Ticket Status Distribution */}
          <div className="chart-card">
            <div className="chart-header">
              <h3 className="chart-title">Ticket Status Distribution</h3>
            </div>
            <div className="chart-content">
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({name, percent}) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Priority Distribution */}
          <div className="chart-card">
            <div className="chart-header">
              <h3 className="chart-title">Priority Distribution</h3>
            </div>
            <div className="chart-content">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={priorityData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="value" fill="#3b82f6" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Daily Ticket Creation Trend */}
          <div className="chart-card chart-card-wide">
            <div className="chart-header">
              <h3 className="chart-title">Daily Ticket Creation (Last 7 Days)</h3>
            </div>
            <div className="chart-content">
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={stats.dailyCreation}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="date" 
                    tickFormatter={(value) => {
                      const date = new Date(value);
                      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                    }}
                  />
                  <YAxis />
                  <Tooltip 
                    labelFormatter={(value) => {
                      const date = new Date(value);
                      return date.toLocaleDateString('en-US', { 
                        weekday: 'long', 
                        month: 'short', 
                        day: 'numeric' 
                      });
                    }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="count" 
                    stroke="#3b82f6" 
                    strokeWidth={3}
                    dot={{ fill: '#3b82f6', strokeWidth: 2, r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="activity-section">
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Quick Stats Summary</h3>
            </div>
            <div className="card-body">
              <div className="summary-grid">
                <div className="summary-item">
                  <span className="summary-label">Resolution Rate</span>
                  <span className="summary-value">
                    {stats.totalTickets > 0 
                      ? ((stats.closedTickets / stats.totalTickets) * 100).toFixed(1)
                      : 0}%
                  </span>
                </div>
                <div className="summary-item">
                  <span className="summary-label">Pending Tickets</span>
                  <span className="summary-value">
                    {stats.openTickets + stats.inProgressTickets}
                  </span>
                </div>
                <div className="summary-item">
                  <span className="summary-label">Recent Activity</span>
                  <span className="summary-value">{stats.recentTickets} last 30 days</span>
                </div>
                <div className="summary-item">
                  <span className="summary-label">Average Daily</span>
                  <span className="summary-value">
                    {(stats.dailyCreation.reduce((sum, day) => sum + day.count, 0) / 7).toFixed(1)} tickets
                  </span>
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

        .stat-icon {
          opacity: 0.8;
        }

        .charts-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
          gap: 1.5rem;
          margin-bottom: 2rem;
        }

        .chart-card {
          background: white;
          border-radius: 12px;
          box-shadow: 0 1px 3px 0 rgb(0 0 0 / 0.1);
          border: 1px solid #e5e7eb;
          overflow: hidden;
        }

        .chart-card-wide {
          grid-column: 1 / -1;
        }

        .chart-header {
          padding: 1.5rem 1.5rem 0;
        }

        .chart-title {
          font-size: 1.125rem;
          font-weight: 600;
          color: #1f2937;
        }

        .chart-content {
          padding: 1rem 1.5rem 1.5rem;
        }

        .activity-section {
          margin-bottom: 2rem;
        }

        .summary-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 1.5rem;
        }

        .summary-item {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .summary-label {
          font-size: 0.875rem;
          font-weight: 500;
          color: #6b7280;
        }

        .summary-value {
          font-size: 1.25rem;
          font-weight: 600;
          color: #1f2937;
        }

        .error {
          text-align: center;
          padding: 2rem;
          color: #ef4444;
          font-size: 1.125rem;
        }

        @media (max-width: 768px) {
          .dashboard-header {
            flex-direction: column;
            align-items: stretch;
            gap: 1rem;
          }

          .dashboard-actions {
            justify-content: center;
          }

          .stats-grid {
            grid-template-columns: 1fr;
          }

          .charts-grid {
            grid-template-columns: 1fr;
          }

          .summary-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        @media (max-width: 480px) {
          .dashboard-container {
            padding: 1rem 0;
          }

          .summary-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};

export default AdminDashboard;
