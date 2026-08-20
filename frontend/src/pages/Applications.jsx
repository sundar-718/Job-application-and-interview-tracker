import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, Plus, Edit2, Trash2, Calendar, MapPin, DollarSign, ChevronLeft, ChevronRight, ExternalLink } from 'lucide-react';
import API from '../services/api';
import { useDebounce } from '../hooks/useDebounce';
import { useToast } from '../context/ToastContext';
import ApplicationModal from '../components/ApplicationModal';
import Modal from '../components/Modal';

const Applications = () => {
  const { showToast } = useToast();
  
  // State variables
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Search & Filter state
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [jobType, setJobType] = useState('');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  const debouncedSearch = useDebounce(search, 500);

  // Modals state
  const [isAppModalOpen, setIsAppModalOpen] = useState(false);
  const [selectedApp, setSelectedApp] = useState(null);
  
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [appToDelete, setAppToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Fetch applications on filter or search changes
  useEffect(() => {
    const fetchApplications = async () => {
      setLoading(true);
      try {
        const queryParams = new URLSearchParams({
          page,
          limit: 8,
          sort,
        });
        
        if (debouncedSearch) queryParams.append('search', debouncedSearch);
        if (status) queryParams.append('status', status);
        if (jobType) queryParams.append('jobType', jobType);

        const res = await API.get(`/applications?${queryParams.toString()}`);
        if (res.data.success) {
          setApplications(res.data.data);
          setTotalPages(res.data.pagination.totalPages);
          setTotalItems(res.data.pagination.total);
        }
      } catch (error) {
        showToast('Failed to load applications', 'error');
      } finally {
        setLoading(false);
      }
    };

    fetchApplications();
  }, [debouncedSearch, status, jobType, sort, page, showToast]);

  // Handle page resets on filter change
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, status, jobType, sort]);

  const handleEditClick = (app) => {
    setSelectedApp(app);
    setIsAppModalOpen(true);
  };

  const handleAddClick = () => {
    setSelectedApp(null);
    setIsAppModalOpen(true);
  };

  const handleDeleteClick = (app) => {
    setAppToDelete(app);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!appToDelete) return;
    setDeleting(true);
    try {
      const res = await API.delete(`/applications/${appToDelete._id}`);
      if (res.data.success) {
        showToast('Application deleted successfully', 'success');
        setIsDeleteModalOpen(false);
        setAppToDelete(null);
        // Refresh list
        setPage(1);
        const queryParams = new URLSearchParams({ page: 1, limit: 8, sort });
        const fetchRes = await API.get(`/applications?${queryParams.toString()}`);
        if (fetchRes.data.success) {
          setApplications(fetchRes.data.data);
          setTotalPages(fetchRes.data.pagination.totalPages);
          setTotalItems(fetchRes.data.pagination.total);
        }
      }
    } catch (error) {
      showToast('Failed to delete application', 'error');
    } finally {
      setDeleting(false);
    }
  };

  // Status Badge Helper
  const getStatusBadgeClass = (statusVal) => {
    switch (statusVal) {
      case 'Saved':
        return 'bg-slate-100 text-slate-600 border border-slate-200';
      case 'Applied':
        return 'bg-blue-50 text-blue-600 border border-blue-250';
      case 'Online Assessment':
        return 'bg-purple-50 text-purple-600 border border-purple-250';
      case 'Technical Interview':
      case 'HR Interview':
        return 'bg-amber-50 text-amber-600 border border-amber-250';
      case 'Offer':
        return 'bg-emerald-50 text-emerald-600 border border-emerald-250';
      case 'Rejected':
        return 'bg-rose-50 text-rose-600 border border-rose-250';
      default:
        return 'bg-slate-100 text-slate-600';
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900">Job Applications</h1>
          <p className="text-slate-500 mt-1">Manage and track your active job application pipelines ({totalItems} total).</p>
        </div>
        <button
          onClick={handleAddClick}
          className="flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-brand-500/10 transition-all hover:bg-brand-500 hover:shadow-brand-500/20 hover-lift shrink-0"
        >
          <Plus className="h-5 w-5" />
          <span>Add Application</span>
        </button>
      </div>

      {/* Filter and Search Panel */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
        {/* Search */}
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-slate-400" />
          </div>
          <input
            type="text"
            placeholder="Search company or title..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="block w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-3 text-sm text-slate-900 placeholder-slate-400 focus:border-brand-500 focus:outline-none"
          />
        </div>

        {/* Status Filter */}
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="block w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-700 focus:border-brand-500 focus:outline-none"
        >
          <option value="">All Statuses</option>
          <option value="Saved">Saved</option>
          <option value="Applied">Applied</option>
          <option value="Online Assessment">Online Assessment</option>
          <option value="Technical Interview">Technical Interview</option>
          <option value="HR Interview">HR Interview</option>
          <option value="Offer">Offer</option>
          <option value="Rejected">Rejected</option>
        </select>

        {/* Job Type Filter */}
        <select
          value={jobType}
          onChange={(e) => setJobType(e.target.value)}
          className="block w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-700 focus:border-brand-500 focus:outline-none"
        >
          <option value="">All Job Types</option>
          <option value="Full-time">Full-time</option>
          <option value="Part-time">Part-time</option>
          <option value="Contract">Contract</option>
          <option value="Internship">Internship</option>
          <option value="Remote">Remote</option>
        </select>

        {/* Sorting option */}
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="block w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-700 focus:border-brand-500 focus:outline-none"
        >
          <option value="newest">Newest Application</option>
          <option value="oldest">Oldest Application</option>
          <option value="updated">Recently Updated</option>
        </select>
      </div>

      {/* Applications Table / Grid */}
      {loading ? (
        <div className="flex h-64 items-center justify-center">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-brand-500 border-t-transparent"></div>
        </div>
      ) : applications.length === 0 ? (
        <div className="flex flex-col items-center justify-center border border-dashed border-slate-200 bg-white rounded-2xl py-16 text-center shadow-sm">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-50 text-slate-400 mb-4 border border-slate-100">
            <Search className="h-6 w-6" />
          </div>
          <h3 className="text-lg font-semibold text-slate-900">No applications found</h3>
          <p className="text-slate-500 mt-1 max-w-sm">Try tweaking your filters or search keywords, or add a new job tracking entry.</p>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="overflow-hidden border border-slate-200 bg-white rounded-2xl shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm text-slate-600">
                <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-100">
                  <tr>
                    <th scope="col" className="px-6 py-4">Role / Company</th>
                    <th scope="col" className="px-6 py-4">Date Applied</th>
                    <th scope="col" className="px-6 py-4">Location / Type</th>
                    <th scope="col" className="px-6 py-4">Salary</th>
                    <th scope="col" className="px-6 py-4">Status</th>
                    <th scope="col" className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {applications.map((app) => (
                    <tr key={app._id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4 font-medium text-slate-900">
                        <div className="flex flex-col">
                          <Link
                            to={`/applications/${app._id}`}
                            className="text-base font-bold text-slate-900 hover:text-brand-600 hover:underline transition-colors"
                          >
                            {app.jobTitle}
                          </Link>
                          <span className="text-slate-500 text-sm flex items-center gap-1 mt-0.5 font-medium">
                            {app.company}
                            {app.jobUrl && (
                              <a
                                href={app.jobUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-brand-500 hover:text-brand-600 inline-flex items-center"
                              >
                                <ExternalLink className="h-3.5 w-3.5 ml-0.5" />
                              </a>
                            )}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-slate-500">
                        <span className="flex items-center gap-1.5">
                          <Calendar className="h-4 w-4 text-slate-400" />
                          {new Date(app.applicationDate).toLocaleDateString()}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className="flex items-center gap-1.5 text-slate-700">
                            <MapPin className="h-4 w-4 text-slate-400" />
                            {app.location}
                          </span>
                          <span className="text-xs text-slate-400 mt-0.5">{app.jobType}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-slate-800 font-semibold">
                        {app.salary ? (
                          <span className="flex items-center gap-0.5">
                            <DollarSign className="h-4 w-4 text-slate-400" />
                            {app.salary}
                          </span>
                        ) : (
                          <span className="text-slate-300 font-normal">—</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${getStatusBadgeClass(app.status)}`}>
                          {app.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2.5">
                          <button
                            onClick={() => handleEditClick(app)}
                            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-brand-600 transition-colors"
                            title="Edit Application"
                          >
                            <Edit2 className="h-4.5 w-4.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteClick(app)}
                            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-red-600 transition-colors"
                            title="Delete Application"
                          >
                            <Trash2 className="h-4.5 w-4.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-slate-200 pt-4">
              <span className="text-sm text-slate-500">
                Page <span className="font-semibold text-slate-900">{page}</span> of{' '}
                <span className="font-semibold text-slate-900">{totalPages}</span>
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPage((p) => Math.max(p - 1, 1))}
                  disabled={page === 1}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 hover:text-slate-900 hover:bg-slate-50 disabled:opacity-40"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
                  disabled={page === totalPages}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 hover:text-slate-900 hover:bg-slate-50 disabled:opacity-40"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Write/Modify Modals */}
      <ApplicationModal
        isOpen={isAppModalOpen}
        onClose={() => setIsAppModalOpen(false)}
        application={selectedApp}
        onSaveSuccess={() => setPage(1)} // triggers reload
      />

      {/* Delete Confirmation Dialog */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Confirm Deletion"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            Are you sure you want to delete the job application for{' '}
            <span className="font-semibold text-slate-900">{appToDelete?.jobTitle}</span> at{' '}
            <span className="font-semibold text-slate-900">{appToDelete?.company}</span>?
          </p>
          <div className="rounded-lg bg-red-50 border border-red-100 p-3.5 text-xs text-red-700">
            <strong>Warning:</strong> Deleting this application will also permanently delete all scheduled interview rounds linked to it. This action is irreversible.
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              onClick={() => setIsDeleteModalOpen(false)}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-500 hover:bg-slate-150 hover:text-slate-700"
            >
              Cancel
            </button>
            <button
              onClick={confirmDelete}
              disabled={deleting}
              className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-500 disabled:opacity-50"
            >
              {deleting ? 'Deleting...' : 'Delete'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Applications;
