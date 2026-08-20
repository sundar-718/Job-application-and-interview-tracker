import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import Modal from './Modal';
import API from '../services/api';
import { useToast } from '../context/ToastContext';

const InterviewModal = ({ isOpen, onClose, jobApplicationId, interview, onSaveSuccess }) => {
  const { showToast } = useToast();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm();

  useEffect(() => {
    if (interview) {
      const interviewDate = interview.date
        ? new Date(interview.date).toISOString().split('T')[0]
        : new Date().toISOString().split('T')[0];

      reset({
        round: interview.round,
        date: interviewDate,
        time: interview.time,
        type: interview.type,
        interviewer: interview.interviewer || '',
        meetingUrl: interview.meetingUrl || '',
        notes: interview.notes || '',
        result: interview.result || 'Pending',
      });
    } else {
      reset({
        round: '',
        date: new Date().toISOString().split('T')[0],
        time: '10:00',
        type: 'Virtual/Video',
        interviewer: '',
        meetingUrl: '',
        notes: '',
        result: 'Pending',
      });
    }
  }, [interview, reset, isOpen]);

  const onSubmit = async (data) => {
    try {
      let res;
      const payload = { ...data, jobApplicationId };
      
      if (interview) {
        // Edit mode
        res = await API.put(`/interviews/${interview._id}`, payload);
      } else {
        // Create mode
        res = await API.post('/interviews', payload);
      }

      if (res.data.success) {
        showToast(
          interview ? 'Interview round updated successfully' : 'Interview round scheduled successfully',
          'success'
        );
        onSaveSuccess();
        onClose();
      }
    } catch (error) {
      showToast(
        error.response?.data?.message || 'Failed to save interview details.',
        'error'
      );
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={interview ? 'Edit Interview Round' : 'Schedule Interview Round'}
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Round Name & Type */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-2xs font-bold uppercase tracking-wider text-slate-500">
              Round / Name *
            </label>
            <input
              type="text"
              {...register('round', { required: 'Round name is required' })}
              className="mt-1 block w-full rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-sm text-slate-800 placeholder-slate-400 focus:border-brand-500 focus:bg-white focus:outline-none"
              placeholder="e.g. Technical Screening"
            />
            {errors.round && (
              <p className="mt-1 text-xs text-red-500">{errors.round.message}</p>
            )}
          </div>

          <div>
            <label className="block text-2xs font-bold uppercase tracking-wider text-slate-500">
              Interview Type *
            </label>
            <select
              {...register('type', { required: 'Type is required' })}
              className="mt-1 block w-full rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-sm text-slate-700 focus:border-brand-500 focus:bg-white focus:outline-none"
            >
              <option value="Virtual/Video">Virtual/Video</option>
              <option value="On-site">On-site</option>
              <option value="Phone Call">Phone Call</option>
              <option value="Take-home Assessment">Take-home Assessment</option>
            </select>
          </div>
        </div>

        {/* Date & Time */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-2xs font-bold uppercase tracking-wider text-slate-500">
              Date *
            </label>
            <input
              type="date"
              {...register('date', { required: 'Date is required' })}
              className="mt-1 block w-full rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-sm text-slate-800 focus:border-brand-500 focus:bg-white focus:outline-none"
            />
            {errors.date && (
              <p className="mt-1 text-xs text-red-500">{errors.date.message}</p>
            )}
          </div>

          <div>
            <label className="block text-2xs font-bold uppercase tracking-wider text-slate-500">
              Time (24-Hour) *
            </label>
            <input
              type="text"
              {...register('time', {
                required: 'Time is required',
                pattern: {
                  value: /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/,
                  message: 'Format must be HH:MM (e.g. 14:30)',
                },
              })}
              className="mt-1 block w-full rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-sm text-slate-800 focus:border-brand-500 focus:bg-white focus:outline-none"
              placeholder="14:00"
            />
            {errors.time && (
              <p className="mt-1 text-xs text-red-500">{errors.time.message}</p>
            )}
          </div>
        </div>

        {/* Interviewer & Meeting URL */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-2xs font-bold uppercase tracking-wider text-slate-500">
              Interviewer Name
            </label>
            <input
              type="text"
              {...register('interviewer')}
              className="mt-1 block w-full rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-sm text-slate-800 placeholder-slate-400 focus:border-brand-500 focus:bg-white focus:outline-none"
              placeholder="e.g. Jane Doe"
            />
          </div>

          <div>
            <label className="block text-2xs font-bold uppercase tracking-wider text-slate-500">
              Meeting URL / Link
            </label>
            <input
              type="url"
              {...register('meetingUrl')}
              className="mt-1 block w-full rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-sm text-slate-800 placeholder-slate-400 focus:border-brand-500 focus:bg-white focus:outline-none"
              placeholder="https://meet.google.com/..."
            />
          </div>
        </div>

        {/* Result status */}
        <div>
          <label className="block text-2xs font-bold uppercase tracking-wider text-slate-500">
            Interview Result
          </label>
          <select
            {...register('result')}
            className="mt-1 block w-full rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-sm text-slate-700 focus:border-brand-500 focus:bg-white focus:outline-none"
          >
            <option value="Pending">Pending</option>
            <option value="Passed">Passed</option>
            <option value="Failed">Failed</option>
            <option value="No Show">No Show</option>
          </select>
        </div>

        {/* Notes */}
        <div>
          <label className="block text-2xs font-bold uppercase tracking-wider text-slate-500">
            Round Preparation Notes
          </label>
          <textarea
            {...register('notes')}
            rows={3}
            className="mt-1 block w-full rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-sm text-slate-800 placeholder-slate-400 focus:border-brand-500 focus:bg-white focus:outline-none"
            placeholder="Focus on behavioral questions, review sorting algorithms..."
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

export default InterviewModal;
