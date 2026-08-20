import JobApplication from '../models/JobApplication.js';
import Interview from '../models/Interview.js';
import { mockDb } from '../utils/mockDb.js';

// @desc    Get dashboard metrics, charts data & upcoming list
// @route   GET /api/dashboard/stats
// @access  Private
export const getStats = async (req, res, next) => {
  try {
    const userId = req.user.id;

    if (global.isMockDB) {
      const userApps = mockDb.applications.filter((a) => a.userId === userId);
      const userInts = mockDb.interviews.filter((i) => i.userId === userId);

      const totalApplications = userApps.length;
      
      const startOfMonth = new Date();
      startOfMonth.setDate(1);
      startOfMonth.setHours(0,0,0,0);
      const applicationsThisMonth = userApps.filter(
        (a) => new Date(a.applicationDate) >= startOfMonth
      ).length;

      // Active applications (Status not Offer and not Rejected)
      const activeApplications = userApps.filter(
        (a) => a.status !== 'Offer' && a.status !== 'Rejected'
      ).length;

      const interviews = userInts.length;
      const offers = userApps.filter((a) => a.status === 'Offer').length;
      const rejections = userApps.filter((a) => a.status === 'Rejected').length;

      // Aggregates for Chart 1: Applications by status
      const statusCounts = {
        Saved: 0,
        Applied: 0,
        'Online Assessment': 0,
        'Technical Interview': 0,
        'HR Interview': 0,
        Offer: 0,
        Rejected: 0,
      };
      userApps.forEach((a) => {
        if (statusCounts[a.status] !== undefined) {
          statusCounts[a.status]++;
        }
      });
      const applicationsByStatus = Object.keys(statusCounts).map((key) => ({
        name: key,
        value: statusCounts[key],
      }));

      // Aggregates for Chart 2: Applications over time (last 6 months)
      const months = [];
      for (let i = 5; i >= 0; i--) {
        const d = new Date();
        d.setMonth(d.getMonth() - i);
        const name = d.toLocaleString('default', { month: 'short', year: 'numeric' });
        months.push({ name, count: 0, monthIndex: d.getMonth(), yearIndex: d.getFullYear() });
      }

      userApps.forEach((a) => {
        const appDate = new Date(a.applicationDate);
        const appMonth = appDate.getMonth();
        const appYear = appDate.getFullYear();
        const monthObj = months.find((m) => m.monthIndex === appMonth && m.yearIndex === appYear);
        if (monthObj) {
          monthObj.count++;
        }
      });

      // Aggregates for Chart 3: Interviews per month (last 6 months)
      const interviewsPerMonth = months.map((m) => ({
        name: m.name,
        count: 0,
      }));

      userInts.forEach((int) => {
        const intDate = new Date(int.date);
        const intMonth = intDate.getMonth();
        const intYear = intDate.getFullYear();
        const monthIndex = months.findIndex((m) => m.monthIndex === intMonth && m.yearIndex === intYear);
        if (monthIndex !== -1) {
          interviewsPerMonth[monthIndex].count++;
        }
      });

      // Upcoming Interviews
      const today = new Date();
      today.setHours(0,0,0,0);
      const upcomingInterviews = userInts
        .filter((int) => new Date(int.date) >= today)
        .sort((a, b) => new Date(a.date) - new Date(b.date))
        .slice(0, 5)
        .map((int) => {
          const app = userApps.find((a) => a._id === int.jobApplicationId);
          return {
            _id: int._id,
            round: int.round,
            date: int.date,
            time: int.time,
            type: int.type,
            interviewer: int.interviewer,
            meetingUrl: int.meetingUrl,
            company: app ? app.company : 'Unknown Company',
            jobTitle: app ? app.jobTitle : 'Unknown Title',
          };
        });

      return res.status(200).json({
        success: true,
        data: {
          metrics: {
            totalApplications,
            applicationsThisMonth,
            activeApplications,
            interviews,
            offers,
            rejections,
          },
          charts: {
            applicationsByStatus,
            applicationsOverTime: months.map((m) => ({ name: m.name, count: m.count })),
            interviewsPerMonth,
          },
          upcomingInterviews,
        },
      });
    }

    // Normal DB Mode using MongoDB Aggregations
    // Main counts
    const totalApplications = await JobApplication.countDocuments({ userId });
    
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0,0,0,0);
    const applicationsThisMonth = await JobApplication.countDocuments({
      userId,
      applicationDate: { $gte: startOfMonth },
    });

    const activeApplications = await JobApplication.countDocuments({
      userId,
      status: { $nin: ['Offer', 'Rejected'] },
    });

    const interviews = await Interview.countDocuments({ userId });
    const offers = await JobApplication.countDocuments({ userId, status: 'Offer' });
    const rejections = await JobApplication.countDocuments({ userId, status: 'Rejected' });

    // Applications by Status
    const statusAgg = await JobApplication.aggregate([
      { $match: { userId } },
      { $group: { _id: '$status', value: { $sum: 1 } } },
    ]);
    
    const statuses = ['Saved', 'Applied', 'Online Assessment', 'Technical Interview', 'HR Interview', 'Offer', 'Rejected'];
    const applicationsByStatus = statuses.map((status) => {
      const match = statusAgg.find((s) => s._id === status);
      return { name: status, value: match ? match.value : 0 };
    });

    // Applications over time (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
    sixMonthsAgo.setDate(1);
    sixMonthsAgo.setHours(0,0,0,0);

    const appsOverTimeAgg = await JobApplication.aggregate([
      { $match: { userId, applicationDate: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: {
            year: { $year: '$applicationDate' },
            month: { $month: '$applicationDate' },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    // Fill months
    const months = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const name = d.toLocaleString('default', { month: 'short', year: 'numeric' });
      const year = d.getFullYear();
      const month = d.getMonth() + 1; // Mongo months are 1-indexed

      const match = appsOverTimeAgg.find((a) => a._id.year === year && a._id.month === month);
      months.push({ name, count: match ? match.count : 0, year, month });
    }

    // Interviews per month (last 6 months)
    const intsOverTimeAgg = await Interview.aggregate([
      { $match: { userId, date: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: {
            year: { $year: '$date' },
            month: { $month: '$date' },
          },
          count: { $sum: 1 },
        },
      },
    ]);

    const interviewsPerMonth = months.map((m) => {
      const match = intsOverTimeAgg.find((i) => i._id.year === m.year && i._id.month === m.month);
      return { name: m.name, count: match ? match.count : 0 };
    });

    // Upcoming interviews
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const upcomingInterviewsRaw = await Interview.find({
      userId,
      date: { $gte: today },
    })
      .populate('jobApplicationId', 'company jobTitle')
      .sort({ date: 1, time: 1 })
      .limit(5);

    const upcomingInterviews = upcomingInterviewsRaw.map((int) => ({
      _id: int._id,
      round: int.round,
      date: int.date,
      time: int.time,
      type: int.type,
      interviewer: int.interviewer,
      meetingUrl: int.meetingUrl,
      company: int.jobApplicationId ? int.jobApplicationId.company : 'Unknown Company',
      jobTitle: int.jobApplicationId ? int.jobApplicationId.jobTitle : 'Unknown Title',
    }));

    res.status(200).json({
      success: true,
      data: {
        metrics: {
          totalApplications,
          applicationsThisMonth,
          activeApplications,
          interviews,
          offers,
          rejections,
        },
        charts: {
          applicationsByStatus,
          applicationsOverTime: months.map((m) => ({ name: m.name, count: m.count })),
          interviewsPerMonth,
        },
        upcomingInterviews,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Seed mock data for demo testing
// @route   POST /api/dashboard/seed
// @access  Private
export const seedData = async (req, res, next) => {
  try {
    const userId = req.user.id;

    // Build sample application lists
    const sampleApps = [
      {
        userId,
        company: 'Google',
        jobTitle: 'Software Engineer II',
        description: 'Design and build next-generation search UI infrastructures.',
        location: 'Mountain View, CA',
        jobType: 'Full-time',
        salary: '$150,000 - $180,000',
        jobUrl: 'https://careers.google.com',
        applicationDate: new Date(new Date().setDate(new Date().getDate() - 15)), // 15 days ago
        status: 'Technical Interview',
        notes: 'Prepare system design fundamentals and study grid graphs.',
      },
      {
        userId,
        company: 'Netflix',
        jobTitle: 'Senior Frontend Engineer',
        description: 'Build premium streaming interface dashboards using React.',
        location: 'Remote',
        jobType: 'Remote',
        salary: '$220,000 - $270,000',
        jobUrl: 'https://netflix.com/careers',
        applicationDate: new Date(new Date().setDate(new Date().getDate() - 5)), // 5 days ago
        status: 'Applied',
        notes: 'Followed up with hiring manager on LinkedIn.',
      },
      {
        userId,
        company: 'Microsoft',
        jobTitle: 'Software Engineer',
        description: 'Contribute to Cloud infrastructure logic inside Azure.',
        location: 'Redmond, WA',
        jobType: 'Full-time',
        salary: '$130,000 - $160,000',
        jobUrl: 'https://careers.microsoft.com',
        applicationDate: new Date(new Date().setDate(new Date().getDate() - 40)), // 40 days ago
        status: 'Offer',
        notes: 'Received written offer! Negotiating base salary matching CA index.',
      },
      {
        userId,
        company: 'Meta',
        jobTitle: 'Fullstack Developer',
        description: 'Develop features for Instagram messaging platform.',
        location: 'Menlo Park, CA',
        jobType: 'Full-time',
        salary: '$160,000 - $200,000',
        jobUrl: 'https://meta.com/careers',
        applicationDate: new Date(new Date().setDate(new Date().getDate() - 25)), // 25 days ago
        status: 'Online Assessment',
        notes: 'Finished HackerRank coding block. Handled binary tree questions.',
      },
      {
        userId,
        company: 'Amazon',
        jobTitle: 'Web Developer',
        description: 'Develop responsive retail portal modules.',
        location: 'Seattle, WA',
        jobType: 'Contract',
        salary: '$90 - $110 / hr',
        jobUrl: 'https://amazon.jobs',
        applicationDate: new Date(new Date().setDate(new Date().getDate() - 60)), // 2 months ago
        status: 'Rejected',
        notes: 'Completed screening round. Failed on LP system design responses.',
      },
      {
        userId,
        company: 'Stripe',
        jobTitle: 'Backend Engineer',
        description: 'Optimize financial ledger aggregation services.',
        location: 'Remote',
        jobType: 'Remote',
        salary: '$170,000 - $210,000',
        jobUrl: 'https://stripe.com/jobs',
        applicationDate: new Date(), // Today
        status: 'Saved',
        notes: 'Interesting role focused on aggregation pipelines.',
      },
    ];

    if (global.isMockDB) {
      const { generateId } = await import('../utils/mockDb.js');
      
      const createdApps = sampleApps.map((app) => {
        const id = generateId();
        return {
          ...app,
          _id: id,
          id,
          createdAt: new Date(),
          updatedAt: new Date(),
        };
      });

      mockDb.applications.push(...createdApps);

      const googleApp = createdApps.find((a) => a.company === 'Google');
      const sampleInts = [
        {
          _id: generateId(),
          userId,
          jobApplicationId: googleApp._id,
          round: 'System Design Interview',
          date: new Date(new Date().setDate(new Date().getDate() + 3)), // in 3 days
          time: '14:30',
          type: 'Virtual/Video',
          interviewer: 'Alex Mercer',
          meetingUrl: 'https://meet.google.com/abc-defg-hij',
          notes: 'Focus on distributed cache consistency and database sharding.',
          result: 'Pending',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      mockDb.interviews.push(...sampleInts);
    } else {
      // Clear current data for this user to make seed clean
      await JobApplication.deleteMany({ userId });
      await Interview.deleteMany({ userId });

      const createdApps = await JobApplication.insertMany(sampleApps);
      const googleApp = createdApps.find((a) => a.company === 'Google');

      const sampleInts = [
        {
          userId,
          jobApplicationId: googleApp._id,
          round: 'System Design Interview',
          date: new Date(new Date().setDate(new Date().getDate() + 3)),
          time: '14:30',
          type: 'Virtual/Video',
          interviewer: 'Alex Mercer',
          meetingUrl: 'https://meet.google.com/abc-defg-hij',
          notes: 'Focus on distributed cache consistency and database sharding.',
          result: 'Pending',
        },
      ];

      await Interview.insertMany(sampleInts);
    }

    res.status(201).json({
      success: true,
      message: 'Demo seed data populated successfully.',
    });
  } catch (error) {
    next(error);
  }
};
