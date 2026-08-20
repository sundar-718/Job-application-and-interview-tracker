import React, { useState, useEffect } from 'react';
import { LayoutDashboard, Briefcase, Calendar, Award, AlertCircle, Clock, ChevronRight, Video, PhoneCall, MapPin, ClipboardList, Database } from 'lucide-react';
import { Link } from 'react-router-dom';
import API from '../services/api';
import { useToast } from '../context/ToastContext';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, PieChart, Pie, Cell, LineChart, Line, CartesianGrid } from 'recharts';

const COLORS = ['#64748b', '#3b82f6', '#a855f7', '#f59e0b', '#ec4899', '#10b981', '#ef4444'];

const Dashboard = () => {
  const { showToast } = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboardStats = async () => {
    setLoading(true);
    try {
      const res = await API.get('/dashboard/stats');
      if (res.data.success) {
        setData(res.data.data);
      }
    } catch (error) {
      showToast('Failed to load dashboard metrics', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const handleSeedData = async () => {
    try {
      const res = await API.post('/dashboard/seed');
      if (res.data.success) {
        showToast('Demo data seeded successfully!', 'success');
        fetchDashboardStats();
      }
    } catch (error) {
      showToast('Failed to seed demo data', 'error');
    }
  };

  const getInterviewIcon = (type) => {
    switch (type) {
      case 'Virtual/Video':
        return <Video className="h-5 w-5 text-blue-500" />;
      case 'Phone Call':
        return <PhoneCall className="h-5 w-5 text-emerald-500" />;
      case 'On-site':
        return <MapPin className="h-5 w-5 text-amber-500" />;
      default:
        return <ClipboardList className="h-5 w-5 text-purple-500" />;
    }
  };

  if (loading) {
    return (
      <div className="flex h-[85vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-brand-500 border-t-transparent"></div>
      </div>
    );
  }

  const { metrics = {}, charts = {}, upcomingInterviews = [] } = data || {};

  const statCards = [
    {
      title: 'Total Applications',
      value: metrics.totalApplications || 0,
      icon: Briefcase,
      color: 'text-blue-600 bg-blue-50 border-blue-100',
    },
    {
      title: 'Applied This Month',
      value: metrics.applicationsThisMonth || 0,
      icon: Calendar,
      color: 'text-purple-600 bg-purple-50 border-purple-100',
    },
    {
      title: 'Active Pipelines',
      value: metrics.activeApplications || 0,
      icon: LayoutDashboard,
      color: 'text-amber-600 bg-amber-50 border-amber-100',
    },
    {
      title: 'Total Interviews',
      value: metrics.interviews || 0,
      icon: Clock,
      color: 'text-blue-600 bg-brand-50 border-brand-100',
    },
    {
      title: 'Job Offers',
      value: metrics.offers || 0,
      icon: Award,
      color: 'text-emerald-600 bg-emerald-50 border-emerald-100',
    },
    {
      title: 'Rejections',
      value: metrics.rejections || 0,
      icon: AlertCircle,
      color: 'text-rose-600 bg-rose-50 border-rose-100',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900">Dashboard</h1>
          <p className="text-slate-500 mt-1">Track key metrics and check your upcoming interview schedule.</p>
        </div>

        {metrics.totalApplications > 0 && (
          <button
            onClick={handleSeedData}
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-all shadow-sm hover-lift"
            title="Reset and repopulate with fresh demo data"
          >
            <Database className="h-4 w-4 text-slate-500" />
            <span>Reset Demo Data</span>
          </button>
        )}
      </div>

      {/* Empty Seed Callout Banner */}
      {metrics.totalApplications === 0 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-5 rounded-2xl bg-brand-50 border border-brand-200 text-brand-900">
          <div className="flex items-center gap-3">
            <ClipboardList className="h-6 w-6 text-brand-600 shrink-0 animate-pulse" />
            <div>
              <h4 className="font-bold text-sm text-brand-900">Your dashboard is empty!</h4>
              <p className="text-xs text-brand-700 mt-0.5">Seed pre-populated demo data (job applications and scheduled interviews) to see how the charts and pipelines work.</p>
            </div>
          </div>
          <button
            onClick={handleSeedData}
            className="rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white shadow-md hover:bg-brand-500 transition-all shrink-0 hover-lift"
          >
            Seed Demo Data
          </button>
        </div>
      )}

      {/* Metrics Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {statCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <div
              key={index}
              className={`glass-panel border rounded-2xl p-4 flex flex-col justify-between hover-lift hover-glow transition-all bg-white`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-2xs font-semibold text-slate-400 uppercase tracking-wider truncate">
                  {card.title}
                </span>
                <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${card.color}`}>
                  <Icon className="h-4.5 w-4.5" />
                </div>
              </div>
              <h2 className="text-3xl font-extrabold text-slate-900 mt-4">{card.value}</h2>
            </div>
          );
        })}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Status Distribution (Pie Chart) */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">Applications by Status</h3>
          <div className="h-64 flex items-center justify-center">
            {charts.applicationsByStatus?.some((item) => item.value > 0) ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={charts.applicationsByStatus.filter((item) => item.value > 0)}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {charts.applicationsByStatus
                      .filter((item) => item.value > 0)
                      .map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '12px' }}
                    itemStyle={{ color: '#0f172a' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-slate-400 text-xs">No status data available.</p>
            )}
          </div>
          <div className="grid grid-cols-2 gap-2 text-2xs pt-2">
            {charts.applicationsByStatus
              ?.filter((item) => item.value > 0)
              .map((item, index) => (
                <div key={item.name} className="flex items-center gap-1.5 truncate">
                  <span
                    className="h-2 w-2 rounded-full shrink-0"
                    style={{ backgroundColor: COLORS[index % COLORS.length] }}
                  ></span>
                  <span className="text-slate-500">{item.name} ({item.value})</span>
                </div>
              ))}
          </div>
        </div>

        {/* Applications Over Time (Bar Chart) */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4 lg:col-span-2">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">Applications History (Last 6 Months)</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.applicationsOverTime}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} allowDecimals={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '12px' }}
                  itemStyle={{ color: '#0f172a' }}
                />
                <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Applications" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Interviews per month (Line Chart) */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4 lg:col-span-2">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">Interviews History</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={charts.interviewsPerMonth}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} allowDecimals={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '12px' }}
                  itemStyle={{ color: '#0f172a' }}
                />
                <Line type="monotone" dataKey="count" stroke="#a855f7" strokeWidth={2} name="Interviews" dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Upcoming interviews list */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4 flex flex-col justify-between">
          <div className="space-y-4 w-full">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">Upcoming Interviews</h3>
            
            {upcomingInterviews.length === 0 ? (
              <div className="text-center py-12 text-slate-400 text-xs">
                No interviews scheduled.
              </div>
            ) : (
              <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
                {upcomingInterviews.map((int) => (
                  <div
                    key={int._id}
                    className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3 hover:border-slate-350 transition-colors"
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white border border-slate-200">
                      {getInterviewIcon(int.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-xs font-bold text-slate-900 truncate">{int.company}</h4>
                      <p className="text-2xs text-slate-500 truncate">{int.jobTitle} • {int.round}</p>
                      <p className="text-2xs text-slate-400 mt-0.5">
                        {new Date(int.date).toLocaleDateString()} @ {int.time}
                      </p>
                    </div>
                    <Link
                      to={`/applications/${int.jobApplicationId?._id || int.jobApplicationId}`}
                      className="text-slate-400 hover:text-brand-500"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
