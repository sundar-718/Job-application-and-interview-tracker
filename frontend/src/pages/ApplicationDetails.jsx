import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Edit2, Calendar, MapPin, DollarSign, Briefcase, ExternalLink, Plus, Trash2, Clock, CheckCircle2, XCircle, AlertCircle } from 'lucide-react';
import API from '../services/api';
import { useToast } from '../context/ToastContext';
import InterviewModal from '../components/InterviewModal';
import ApplicationModal from '../components/ApplicationModal';
import Modal from '../components/Modal';

const ApplicationDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [application, setApplication] = useState(null);
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modals state
  const [isEditAppOpen, setIsEditAppOpen] = useState(false);
  const [isInterviewModalOpen, setIsInterviewModalOpen] = useState(false);
  const [selectedInterview, setSelectedInterview] = useState(null);

  const [isDeleteAppOpen, setIsDeleteAppOpen] = useState(false);
  const [isDeleteIntOpen, setIsDeleteIntOpen] = useState(false);
  const [intToDelete, setIntToDelete] = useState(null);

  const [updatingStatus, setUpdatingStatus] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const appRes = await API.get(`/applications/${id}`);
      const intRes = await API.get(`/interviews?jobApplicationId=${id}`);
      
      if (appRes.data.success) setApplication(appRes.data.data);
      if (intRes.data.success) setInterviews(intRes.data.data);
    } catch (error) {
      showToast('Failed to load application history', 'error');
      navigate('/applications');
    } finally {
      setLoading(false);
    }
  }, [id, navigate, showToast]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Handle application status update directly from details page
  const handleStatusChange = async (newStatus) => {
    setUpdatingStatus(true);
    try {
      const res = await API.put(`/applications/${id}`, { ...application, status: newStatus });
      if (res.data.success) {
        setApplication(res.data.data);
        showToast(`Status updated to ${newStatus}`, 'success');
      }
    } catch (error) {
      showToast('Failed to update status', 'error');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleDeleteApp = async () => {
    try {
      const res = await API.delete(`/applications/${id}`);
      if (res.data.success) {
        showToast('Application deleted successfully', 'success');
        navigate('/applications');
      }
    } catch (error) {
      showToast('Failed to delete application', 'error');
    }
  };

  const handleEditInterview = (interview) => {
    setSelectedInterview(interview);
    setIsInterviewModalOpen(true);
  };

  const handleAddInterview = () => {
    setSelectedInterview(null);
    setIsInterviewModalOpen(true);
  };

  const handleDeleteInterviewClick = (interview) => {
    setIntToDelete(interview);
    setIsDeleteIntOpen(true);
  };

  const confirmDeleteInterview = async () => {
    if (!intToDelete) return;
    try {
      const res = await API.delete(`/interviews/${intToDelete._id}`);
      if (res.data.success) {
        showToast('Interview round removed', 'success');
        setIsDeleteIntOpen(false);
        setIntToDelete(null);
        fetchData();
      }
    } catch (error) {
      showToast('Failed to remove interview round', 'error');
    }
  };

  const getResultIcon = (result) => {
    switch (result) {
      case 'Passed':
        return <CheckCircle2 className="h-5 w-5 text-emerald-500" />;
      case 'Failed':
        return <XCircle className="h-5 w-5 text-rose-500" />;
      case 'No Show':
        return <AlertCircle className="h-5 w-5 text-slate-400" />;
      default:
        return <Clock className="h-5 w-5 text-amber-500 animate-pulse" />;
    }
  };

  const getResultBadgeClass = (result) => {
    switch (result) {
      case 'Passed':
        return 'bg-emerald-50 text-emerald-600 border border-emerald-200';
      case 'Failed':
        return 'bg-rose-50 text-rose-600 border border-rose-200';
      case 'No Show':
        return 'bg-slate-100 text-slate-600 border border-slate-200';
      default:
        return 'bg-amber-50 text-amber-600 border border-amber-200';
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-brand-500 border-t-transparent"></div>
      </div>
    );
  }

  if (!application) return null;

  return (
    <div className="space-y-6">
      {/* Back to applications */}
      <div className="flex items-center justify-between">
        <Link
          to="/applications"
          className="flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-slate-800 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Applications</span>
        </Link>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsEditAppOpen(true)}
            className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-slate-900 shadow-sm"
          >
            <Edit2 className="h-3.5 w-3.5" />
            <span>Edit</span>
          </button>
          <button
            onClick={() => setIsDeleteAppOpen(true)}
            className="flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50/50 px-3.5 py-2 text-xs font-semibold text-red-655 hover:bg-rose-50 text-red-600"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Delete</span>
          </button>
        </div>
      </div>

      {/* Main Details Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Job Info */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                {application.company}
              </span>
              <h1 className="text-3xl font-extrabold text-slate-900 mt-1 flex items-center gap-2">
                {application.jobTitle}
                {application.jobUrl && (
                  <a
                    href={application.jobUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-slate-400 hover:text-brand-655"
                  >
                    <ExternalLink className="h-5 w-5" />
                  </a>
                )}
              </h1>
            </div>

            {/* Quick Metadata Attributes Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-4 border-y border-slate-100">
              <div className="flex flex-col">
                <span className="text-xs text-slate-400 flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" /> Location
                </span>
                <span className="text-sm font-bold text-slate-800 mt-1">{application.location}</span>
              </div>
              <div className="flex flex-col">
                <span className="text-xs text-slate-400 flex items-center gap-1">
                  <Briefcase className="h-3.5 w-3.5" /> Job Type
                </span>
                <span className="text-sm font-bold text-slate-800 mt-1">{application.jobType}</span>
              </div>
              <div className="flex flex-col">
                <span className="text-xs text-slate-400 flex items-center gap-1">
                  <DollarSign className="h-3.5 w-3.5" /> Salary Range
                </span>
                <span className="text-sm font-bold text-slate-800 mt-1">
                  {application.salary || 'Not specified'}
                </span>
              </div>
              <div className="flex flex-col">
                <span className="text-xs text-slate-400 flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" /> Applied Date
                </span>
                <span className="text-sm font-bold text-slate-800 mt-1">
                  {new Date(application.applicationDate).toLocaleDateString()}
                </span>
              </div>
            </div>

            {/* Job Description */}
            {application.description && (
              <div className="space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Job Description</h3>
                <p className="text-slate-700 text-sm whitespace-pre-wrap leading-relaxed font-medium">
                  {application.description}
                </p>
              </div>
            )}

            {/* Application Notes */}
            <div className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Personal Notes / Reminders</h3>
              <div className="rounded-xl bg-slate-50 p-4 border border-slate-200 text-slate-700 text-sm whitespace-pre-wrap min-h-[80px] font-medium">
                {application.notes || 'No notes saved. Click Edit to add some notes.'}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Pipeline Status & Interviews */}
        <div className="space-y-6">
          {/* Pipeline Status Selector */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Pipeline Status</h3>
            
            <div className="relative">
              <select
                value={application.status}
                disabled={updatingStatus}
                onChange={(e) => handleStatusChange(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm font-semibold text-slate-800 focus:border-brand-500 focus:outline-none disabled:opacity-50"
              >
                <option value="Saved">Saved</option>
                <option value="Applied">Applied</option>
                <option value="Online Assessment">Online Assessment</option>
                <option value="Technical Interview">Technical Interview</option>
                <option value="HR Interview">HR Interview</option>
                <option value="Offer">Offer</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>
          </div>

          {/* Interviews Schedule Tracker */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Interviews</h3>
              <button
                onClick={handleAddInterview}
                className="flex items-center gap-1 rounded-lg bg-brand-50 border border-brand-100 px-2.5 py-1.5 text-xs font-semibold text-brand-600 hover:bg-brand-100/60"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Round</span>
              </button>
            </div>

            {interviews.length === 0 ? (
              <div className="text-center py-8 rounded-xl bg-slate-50 border border-slate-200/60 text-slate-400 text-xs">
                No interview rounds scheduled yet.
              </div>
            ) : (
              <div className="relative border-l border-slate-200 ml-3 pl-5 space-y-5">
                {interviews.map((int) => (
                  <div key={int._id} className="relative group">
                    {/* Timeline dot */}
                    <span className="absolute -left-[29px] top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-white border border-slate-200">
                      <span className="h-1.5 w-1.5 rounded-full bg-brand-500"></span>
                    </span>

                    <div className="flex flex-col gap-1.5 rounded-xl border border-slate-200/80 bg-slate-50/50 p-4 hover:border-slate-300 transition-colors">
                      <div className="flex items-start justify-between">
                        <div>
                          <h4 className="text-sm font-bold text-slate-900">{int.round}</h4>
                          <span className="text-xs text-slate-400 flex items-center gap-1 mt-0.5 font-medium">
                            <Clock className="h-3.5 w-3.5 text-slate-400" />
                            {new Date(int.date).toLocaleDateString()} @ {int.time}
                          </span>
                        </div>
                        <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-2xs font-semibold ${getResultBadgeClass(int.result)}`}>
                          {int.result}
                        </span>
                      </div>

                      {/* Detail row */}
                      {(int.interviewer || int.meetingUrl) && (
                        <div className="text-xs text-slate-600 border-t border-slate-100 pt-2 flex flex-col gap-1 font-medium">
                          {int.interviewer && (
                            <p>
                              <span className="text-slate-400">Interviewer:</span> {int.interviewer}
                            </p>
                          )}
                          {int.meetingUrl && (
                            <a
                              href={int.meetingUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-brand-600 hover:underline hover:text-brand-500 truncate"
                            >
                              Join Meeting
                            </a>
                          )}
                        </div>
                      )}

                      {/* preparation notes */}
                      {int.notes && (
                        <p className="text-xs text-slate-500 border-t border-slate-100 pt-2 italic">
                          "{int.notes}"
                        </p>
                      )}

                      {/* actions */}
                      <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-2">
                        <button
                          onClick={() => handleEditInterview(int)}
                          className="text-slate-400 hover:text-brand-600"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteInterviewClick(int)}
                          className="text-slate-400 hover:text-red-655 text-red-500"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Editing Application Modal */}
      <ApplicationModal
        isOpen={isEditAppOpen}
        onClose={() => setIsEditAppOpen(false)}
        application={application}
        onSaveSuccess={fetchData}
      />

      {/* Interview Scheduling/Editing Modal */}
      <InterviewModal
        isOpen={isInterviewModalOpen}
        onClose={() => setIsInterviewModalOpen(false)}
        jobApplicationId={id}
        interview={selectedInterview}
        onSaveSuccess={fetchData}
      />

      {/* Application Deletion Confirmation */}
      <Modal
        isOpen={isDeleteAppOpen}
        onClose={() => setIsDeleteAppOpen(false)}
        title="Confirm Application Deletion"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            Are you sure you want to delete this job application for{' '}
            <span className="font-semibold text-slate-900">{application.jobTitle}</span> at{' '}
            <span className="font-semibold text-slate-900">{application.company}</span>?
          </p>
          <div className="rounded-lg bg-red-50 border border-red-100 p-3.5 text-xs text-red-700">
            <strong>Warning:</strong> Deleting this application will also permanently delete all associated interview records.
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              onClick={() => setIsDeleteAppOpen(false)}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-500 hover:bg-slate-50 hover:text-slate-700"
            >
              Cancel
            </button>
            <button
              onClick={handleDeleteApp}
              className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-500"
            >
              Delete
            </button>
          </div>
        </div>
      </Modal>

      {/* Interview Deletion Confirmation */}
      <Modal
        isOpen={isDeleteIntOpen}
        onClose={() => setIsDeleteIntOpen(false)}
        title="Confirm Interview Deletion"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            Are you sure you want to delete the interview round:{' '}
            <span className="font-semibold text-slate-900">{intToDelete?.round}</span>?
          </p>
          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              onClick={() => setIsDeleteIntOpen(false)}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-500 hover:bg-slate-50 hover:text-slate-700"
            >
              Cancel
            </button>
            <button
              onClick={confirmDeleteInterview}
              className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-500"
            >
              Delete
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default ApplicationDetails;
