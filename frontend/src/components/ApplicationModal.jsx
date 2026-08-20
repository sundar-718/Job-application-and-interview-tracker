import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import Modal from './Modal';
import API from '../services/api';
import { useToast } from '../context/ToastContext';

const ApplicationModal = ({ isOpen, onClose, application, onSaveSuccess }) => {
  const { showToast } = useToast();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm();

  // Reset form when application changes or modal opens
  useEffect(() => {
    if (application) {
      // Format date for HTML input type="date"
      const appDate = application.applicationDate 
        ? new Date(application.applicationDate).toISOString().split('T')[0]
        : new Date().toISOString().split('T')[0];
      
      reset({
        company: application.company,
        jobTitle: application.jobTitle,
        description: application.description || '',
        location: application.location,
        jobType: application.jobType,
        salary: application.salary || '',
        jobUrl: application.jobUrl || '',
        applicationDate: appDate,
        status: application.status,
        notes: application.notes || '',
      });
    } else {
      reset({
        company: '',
        jobTitle: '',
        description: '',
        location: '',
        jobType: 'Full-time',
        salary: '',
        jobUrl: '',
        applicationDate: new Date().toISOString().split('T')[0],
        status: 'Saved',
        notes: '',
      });
    }
  }, [application, reset, isOpen]);

  const onSubmit = async (data) => {
    try {
      let res;
      if (application) {
        // Edit mode
        res = await API.put(`/applications/${application._id}`, data);
      } else {
        // Add mode
        res = await API.post('/applications', data);
      }

      if (res.data.success) {
        showToast(
          application ? 'Application updated successfully' : 'Application created successfully',
          'success'
        );
        onSaveSuccess();
        onClose();
      }
    } catch (error) {
      showToast(
        error.response?.data?.message || 'Failed to save application. Please try again.',
        'error'
      );
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={application ? 'Edit Job Application' : 'Add Job Application'}
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Grid for Title and Company */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-2xs font-bold uppercase tracking-wider text-slate-500">
              Job Title *
            </label>
            <input
              type="text"
              {...register('jobTitle', { required: 'Job title is required' })}
              className="mt-1 block w-full rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-sm text-slate-800 placeholder-slate-400 focus:border-brand-500 focus:bg-white focus:outline-none"
              placeholder="Frontend Engineer"
            />
            {errors.jobTitle && (
              <p className="mt-1 text-xs text-red-500">{errors.jobTitle.message}</p>
            )}
          </div>

          <div>
            <label className="block text-2xs font-bold uppercase tracking-wider text-slate-500">
              Company *
            </label>
            <input
              type="text"
              {...register('company', { required: 'Company is required' })}
              className="mt-1 block w-full rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-sm text-slate-800 placeholder-slate-400 focus:border-brand-500 focus:bg-white focus:outline-none"
              placeholder="Google"
            />
            {errors.company && (
              <p className="mt-1 text-xs text-red-500">{errors.company.message}</p>
            )}
          </div>
        </div>

        {/* Location & Job Type */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-2xs font-bold uppercase tracking-wider text-slate-500">
              Location *
            </label>
            <input
              type="text"
              {...register('location', { required: 'Location is required' })}
              className="mt-1 block w-full rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-sm text-slate-800 placeholder-slate-400 focus:border-brand-500 focus:bg-white focus:outline-none"
              placeholder="Mountain View, CA"
            />
            {errors.location && (
              <p className="mt-1 text-xs text-red-500">{errors.location.message}</p>
            )}
          </div>

          <div>
            <label className="block text-2xs font-bold uppercase tracking-wider text-slate-500">
              Job Type *
            </label>
            <select
              {...register('jobType', { required: 'Job type is required' })}
              className="mt-1 block w-full rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-sm text-slate-700 focus:border-brand-500 focus:bg-white focus:outline-none"
            >
              <option value="Full-time">Full-time</option>
              <option value="Part-time">Part-time</option>
              <option value="Contract">Contract</option>
              <option value="Internship">Internship</option>
              <option value="Remote">Remote</option>
            </select>
          </div>
        </div>

        {/* Salary & Application Date */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-2xs font-bold uppercase tracking-wider text-slate-500">
              Salary Range
            </label>
            <input
              type="text"
              {...register('salary')}
              className="mt-1 block w-full rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-sm text-slate-800 placeholder-slate-400 focus:border-brand-500 focus:bg-white focus:outline-none"
              placeholder="e.g. $120k - $140k"
            />
          </div>

          <div>
            <label className="block text-2xs font-bold uppercase tracking-wider text-slate-500">
              Application Date *
            </label>
            <input
              type="date"
              {...register('applicationDate', { required: 'Date is required' })}
              className="mt-1 block w-full rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-sm text-slate-800 focus:border-brand-500 focus:bg-white focus:outline-none"
            />
            {errors.applicationDate && (
              <p className="mt-1 text-xs text-red-500">{errors.applicationDate.message}</p>
            )}
          </div>
        </div>

        {/* Job URL & Status */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-2xs font-bold uppercase tracking-wider text-slate-500">
              Job Post URL
            </label>
            <input
              type="url"
              {...register('jobUrl')}
              className="mt-1 block w-full rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-sm text-slate-800 placeholder-slate-400 focus:border-brand-500 focus:bg-white focus:outline-none"
              placeholder="https://careers.google.com/..."
            />
          </div>

          <div>
            <label className="block text-2xs font-bold uppercase tracking-wider text-slate-500">
              Status *
            </label>
            <select
              {...register('status', { required: 'Status is required' })}
              className="mt-1 block w-full rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-sm text-slate-700 focus:border-brand-500 focus:bg-white focus:outline-none"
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

        {/* Job Description */}
        <div>
          <label className="block text-2xs font-bold uppercase tracking-wider text-slate-500">
            Description
          </label>
          <textarea
            {...register('description')}
            rows={3}
            className="mt-1 block w-full rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-sm text-slate-800 placeholder-slate-400 focus:border-brand-500 focus:bg-white focus:outline-none"
            placeholder="Role details, requirements..."
          />
        </div>

        {/* Notes */}
        <div>
          <label className="block text-2xs font-bold uppercase tracking-wider text-slate-500">
            Notes / Reminders
          </label>
          <textarea
            {...register('notes')}
            rows={2}
            className="mt-1 block w-full rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-sm text-slate-800 placeholder-slate-400 focus:border-brand-500 focus:bg-white focus:outline-none"
            placeholder="Add follow-up notes..."
          />
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-700"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-500 disabled:opacity-50"
          >
            {isSubmitting ? 'Saving...' : 'Save'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default ApplicationModal;
