import mongoose from 'mongoose';

const jobApplicationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    company: {
      type: String,
      required: [true, 'Please add a company name'],
      trim: true,
      index: true,
    },
    jobTitle: {
      type: String,
      required: [true, 'Please add a job title'],
      trim: true,
      index: true,
    },
    description: {
      type: String,
      default: '',
    },
    location: {
      type: String,
      required: [true, 'Please add a location'],
      trim: true,
    },
    jobType: {
      type: String,
      required: [true, 'Please select a job type'],
      enum: ['Full-time', 'Part-time', 'Contract', 'Internship', 'Remote'],
    },
    salary: {
      type: String,
      default: '',
    },
    jobUrl: {
      type: String,
      default: '',
    },
    applicationDate: {
      type: Date,
      required: [true, 'Please add an application date'],
      default: Date.now,
    },
    status: {
      type: String,
      required: true,
      enum: [
        'Saved',
        'Applied',
        'Online Assessment',
        'Technical Interview',
        'HR Interview',
        'Offer',
        'Rejected',
      ],
      default: 'Saved',
      index: true,
    },
    notes: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

// Compound indexes for optimal performance during dashboard query filters & sorting
jobApplicationSchema.index({ userId: 1, status: 1 });
jobApplicationSchema.index({ userId: 1, applicationDate: -1 });

const JobApplication = mongoose.model('JobApplication', jobApplicationSchema);
export default JobApplication;
