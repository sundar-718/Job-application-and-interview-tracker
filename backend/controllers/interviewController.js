import Interview from '../models/Interview.js';
import JobApplication from '../models/JobApplication.js';
import ErrorResponse from '../utils/errorResponse.js';
import { mockDb, generateId } from '../utils/mockDb.js';

// Helper to populate application details in mock interviews
const mockPopulate = (interview) => {
  const app = mockDb.applications.find((a) => a._id === interview.jobApplicationId);
  return {
    ...interview,
    jobApplicationId: app
      ? { _id: app._id, company: app.company, jobTitle: app.jobTitle }
      : null,
  };
};

// @desc    Get all user interviews (optional filter by job application, or get upcoming)
// @route   GET /api/interviews
// @access  Private
export const getInterviews = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { jobApplicationId, upcoming } = req.query;

    if (global.isMockDB) {
      let filtered = mockDb.interviews.filter((int) => int.userId === userId);

      if (jobApplicationId) {
        filtered = filtered.filter((int) => int.jobApplicationId === jobApplicationId);
      }

      if (upcoming === 'true') {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        filtered = filtered.filter((int) => new Date(int.date) >= today);
      }

      // Sort chronologically (earliest first)
      filtered.sort((a, b) => {
        const dateA = new Date(a.date);
        const dateB = new Date(b.date);
        if (dateA - dateB !== 0) return dateA - dateB;
        return a.time.localeCompare(b.time);
      });

      // Map populated fields
      const populatedData = filtered.map(mockPopulate);

      return res.status(200).json({
        success: true,
        count: populatedData.length,
        data: populatedData,
      });
    }

    // Normal DB Mode
    const query = { userId };
    if (jobApplicationId) {
      query.jobApplicationId = jobApplicationId;
    }
    if (upcoming === 'true') {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      query.date = { $gte: today };
    }

    const interviews = await Interview.find(query)
      .populate('jobApplicationId', 'company jobTitle')
      .sort({ date: 1, time: 1 });

    res.status(200).json({
      success: true,
      count: interviews.length,
      data: interviews,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single interview details
// @route   GET /api/interviews/:id
// @access  Private
export const getInterviewById = async (req, res, next) => {
  try {
    if (global.isMockDB) {
      const interview = mockDb.interviews.find(
        (int) => int._id === req.params.id && int.userId === req.user.id
      );

      if (!interview) {
        return next(new ErrorResponse('Interview not found or unauthorized', 404));
      }

      return res.status(200).json({
        success: true,
        data: mockPopulate(interview),
      });
    }

    // Normal DB Mode
    const interview = await Interview.findOne({
      _id: req.params.id,
      userId: req.user.id,
    }).populate('jobApplicationId', 'company jobTitle');

    if (!interview) {
      return next(new ErrorResponse('Interview not found or unauthorized', 404));
    }

    res.status(200).json({
      success: true,
      data: interview,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create an interview round
// @route   POST /api/interviews
// @access  Private
export const createInterview = async (req, res, next) => {
  const { jobApplicationId } = req.body;

  try {
    if (global.isMockDB) {
      const application = mockDb.applications.find(
        (app) => app._id === jobApplicationId && app.userId === req.user.id
      );

      if (!application) {
        return next(new ErrorResponse('Associated job application not found or unauthorized', 404));
      }

      const id = generateId();
      const interview = {
        _id: id,
        id: id,
        userId: req.user.id,
        jobApplicationId: req.body.jobApplicationId,
        round: req.body.round,
        date: new Date(req.body.date),
        time: req.body.time,
        type: req.body.type,
        interviewer: req.body.interviewer || '',
        meetingUrl: req.body.meetingUrl || '',
        notes: req.body.notes || '',
        result: req.body.result || 'Pending',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockDb.interviews.push(interview);

      return res.status(201).json({
        success: true,
        message: 'Interview round created successfully (Demo Mode)',
        data: interview,
      });
    }

    // Normal DB Mode
    const application = await JobApplication.findOne({
      _id: jobApplicationId,
      userId: req.user.id,
    });

    if (!application) {
      return next(new ErrorResponse('Associated job application not found or unauthorized', 404));
    }

    req.body.userId = req.user.id;
    const interview = await Interview.create(req.body);

    res.status(201).json({
      success: true,
      message: 'Interview round created successfully',
      data: interview,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update an interview round
// @route   PUT /api/interviews/:id
// @access  Private
export const updateInterview = async (req, res, next) => {
  try {
    if (global.isMockDB) {
      const index = mockDb.interviews.findIndex(
        (int) => int._id === req.params.id && int.userId === req.user.id
      );

      if (index === -1) {
        return next(new ErrorResponse('Interview round not found or unauthorized', 404));
      }

      const updated = {
        ...mockDb.interviews[index],
        round: req.body.round ?? mockDb.interviews[index].round,
        date: req.body.date ? new Date(req.body.date) : mockDb.interviews[index].date,
        time: req.body.time ?? mockDb.interviews[index].time,
        type: req.body.type ?? mockDb.interviews[index].type,
        interviewer: req.body.interviewer ?? mockDb.interviews[index].interviewer,
        meetingUrl: req.body.meetingUrl ?? mockDb.interviews[index].meetingUrl,
        notes: req.body.notes ?? mockDb.interviews[index].notes,
        result: req.body.result ?? mockDb.interviews[index].result,
        updatedAt: new Date(),
      };

      mockDb.interviews[index] = updated;

      return res.status(200).json({
        success: true,
        message: 'Interview details updated successfully (Demo Mode)',
        data: mockPopulate(updated),
      });
    }

    // Normal DB Mode
    let interview = await Interview.findOne({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!interview) {
      return next(new ErrorResponse('Interview round not found or unauthorized', 404));
    }

    interview = await Interview.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      message: 'Interview details updated successfully',
      data: interview,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete an interview round
// @route   DELETE /api/interviews/:id
// @access  Private
export const deleteInterview = async (req, res, next) => {
  try {
    if (global.isMockDB) {
      const index = mockDb.interviews.findIndex(
        (int) => int._id === req.params.id && int.userId === req.user.id
      );

      if (index === -1) {
        return next(new ErrorResponse('Interview round not found or unauthorized', 404));
      }

      mockDb.interviews.splice(index, 1);

      return res.status(200).json({
        success: true,
        message: 'Interview round deleted successfully (Demo Mode)',
      });
    }

    // Normal DB Mode
    const interview = await Interview.findOne({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!interview) {
      return next(new ErrorResponse('Interview round not found or unauthorized', 404));
    }

    await Interview.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Interview round deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};
