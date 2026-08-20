import JobApplication from '../models/JobApplication.js';
import Interview from '../models/Interview.js';
import ErrorResponse from '../utils/errorResponse.js';
import { mockDb, generateId } from '../utils/mockDb.js';

// @desc    Get all user job applications (with filter, search, sort, paginate)
// @route   GET /api/applications
// @access  Private
export const getApplications = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { search, status, jobType, location, sort, page = 1, limit = 10 } = req.query;

    if (global.isMockDB) {
      let filtered = mockDb.applications.filter((app) => app.userId === userId);

      // Search keyword filter
      if (search) {
        const keyword = search.toLowerCase();
        filtered = filtered.filter(
          (app) =>
            app.company.toLowerCase().includes(keyword) ||
            app.jobTitle.toLowerCase().includes(keyword)
        );
      }

      // Filter attributes
      if (status) {
        filtered = filtered.filter((app) => app.status === status);
      }
      if (jobType) {
        filtered = filtered.filter((app) => app.jobType === jobType);
      }
      if (location) {
        const locKeyword = location.toLowerCase();
        filtered = filtered.filter((app) => app.location.toLowerCase().includes(locKeyword));
      }

      // Sorting
      if (sort === 'oldest') {
        filtered.sort((a, b) => new Date(a.applicationDate) - new Date(b.applicationDate));
      } else if (sort === 'updated') {
        filtered.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
      } else {
        // default newest
        filtered.sort((a, b) => new Date(b.applicationDate) - new Date(a.applicationDate));
      }

      // Pagination
      const pageNum = parseInt(page, 10);
      const limitNum = parseInt(limit, 10);
      const startIndex = (pageNum - 1) * limitNum;
      const paginatedData = filtered.slice(startIndex, startIndex + limitNum);
      const totalPages = Math.ceil(filtered.length / limitNum);

      return res.status(200).json({
        success: true,
        count: paginatedData.length,
        pagination: {
          total: filtered.length,
          totalPages,
          currentPage: pageNum,
          limit: limitNum,
        },
        data: paginatedData,
      });
    }

    // Normal DB Mode
    const query = { userId };
    if (search) {
      query.$or = [
        { company: { $regex: search, $options: 'i' } },
        { jobTitle: { $regex: search, $options: 'i' } },
      ];
    }
    if (status) query.status = status;
    if (jobType) query.jobType = jobType;
    if (location) query.location = { $regex: location, $options: 'i' };

    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    let sortOptions = { applicationDate: -1 };
    if (sort === 'oldest') sortOptions = { applicationDate: 1 };
    else if (sort === 'updated') sortOptions = { updatedAt: -1 };

    const totalApplications = await JobApplication.countDocuments(query);
    const applications = await JobApplication.find(query)
      .sort(sortOptions)
      .skip(skip)
      .limit(limitNum);

    const totalPages = Math.ceil(totalApplications / limitNum);

    res.status(200).json({
      success: true,
      count: applications.length,
      pagination: {
        total: totalApplications,
        totalPages,
        currentPage: pageNum,
        limit: limitNum,
      },
      data: applications,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single job application details
// @route   GET /api/applications/:id
// @access  Private
export const getApplicationById = async (req, res, next) => {
  try {
    if (global.isMockDB) {
      const application = mockDb.applications.find(
        (app) => app._id === req.params.id && app.userId === req.user.id
      );

      if (!application) {
        return next(new ErrorResponse('Job application not found or unauthorized', 404));
      }

      return res.status(200).json({
        success: true,
        data: application,
      });
    }

    // Normal DB Mode
    const application = await JobApplication.findOne({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!application) {
      return next(new ErrorResponse('Job application not found or unauthorized', 404));
    }

    res.status(200).json({
      success: true,
      data: application,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a job application
// @route   POST /api/applications
// @access  Private
export const createApplication = async (req, res, next) => {
  try {
    if (global.isMockDB) {
      const id = generateId();
      const application = {
        _id: id,
        id: id,
        userId: req.user.id,
        company: req.body.company,
        jobTitle: req.body.jobTitle,
        description: req.body.description || '',
        location: req.body.location,
        jobType: req.body.jobType,
        salary: req.body.salary || '',
        jobUrl: req.body.jobUrl || '',
        applicationDate: req.body.applicationDate ? new Date(req.body.applicationDate) : new Date(),
        status: req.body.status || 'Saved',
        notes: req.body.notes || '',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockDb.applications.push(application);

      return res.status(201).json({
        success: true,
        message: 'Job application created successfully (Demo Mode)',
        data: application,
      });
    }

    // Normal DB Mode
    req.body.userId = req.user.id;
    const application = await JobApplication.create(req.body);

    res.status(201).json({
      success: true,
      message: 'Job application created successfully',
      data: application,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a job application
// @route   PUT /api/applications/:id
// @access  Private
export const updateApplication = async (req, res, next) => {
  try {
    if (global.isMockDB) {
      const index = mockDb.applications.findIndex(
        (app) => app._id === req.params.id && app.userId === req.user.id
      );

      if (index === -1) {
        return next(new ErrorResponse('Job application not found or unauthorized', 404));
      }

      const updated = {
        ...mockDb.applications[index],
        company: req.body.company ?? mockDb.applications[index].company,
        jobTitle: req.body.jobTitle ?? mockDb.applications[index].jobTitle,
        description: req.body.description ?? mockDb.applications[index].description,
        location: req.body.location ?? mockDb.applications[index].location,
        jobType: req.body.jobType ?? mockDb.applications[index].jobType,
        salary: req.body.salary ?? mockDb.applications[index].salary,
        jobUrl: req.body.jobUrl ?? mockDb.applications[index].jobUrl,
        applicationDate: req.body.applicationDate ? new Date(req.body.applicationDate) : mockDb.applications[index].applicationDate,
        status: req.body.status ?? mockDb.applications[index].status,
        notes: req.body.notes ?? mockDb.applications[index].notes,
        updatedAt: new Date(),
      };

      mockDb.applications[index] = updated;

      return res.status(200).json({
        success: true,
        message: 'Job application updated successfully (Demo Mode)',
        data: updated,
      });
    }

    // Normal DB Mode
    let application = await JobApplication.findOne({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!application) {
      return next(new ErrorResponse('Job application not found or unauthorized', 404));
    }

    application = await JobApplication.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      message: 'Job application updated successfully',
      data: application,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a job application (cascades deleting all associated interviews)
// @route   DELETE /api/applications/:id
// @access  Private
export const deleteApplication = async (req, res, next) => {
  try {
    if (global.isMockDB) {
      const index = mockDb.applications.findIndex(
        (app) => app._id === req.params.id && app.userId === req.user.id
      );

      if (index === -1) {
        return next(new ErrorResponse('Job application not found or unauthorized', 404));
      }

      // Delete application
      mockDb.applications.splice(index, 1);

      // Cascading delete mock interviews
      mockDb.interviews = mockDb.interviews.filter(
        (int) => int.jobApplicationId !== req.params.id
      );

      return res.status(200).json({
        success: true,
        message: 'Job application and linked interviews removed successfully (Demo Mode)',
      });
    }

    // Normal DB Mode
    const application = await JobApplication.findOne({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!application) {
      return next(new ErrorResponse('Job application not found or unauthorized', 404));
    }

    await Interview.deleteMany({ jobApplicationId: req.params.id });
    await JobApplication.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Job application and linked interviews removed successfully',
    });
  } catch (error) {
    next(error);
  }
};
