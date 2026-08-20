import mongoose from 'mongoose';

const interviewSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    jobApplicationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'JobApplication',
      required: true,
      index: true,
    },
    round: {
      type: String,
      required: [true, 'Please add an interview round/name'],
      trim: true,
    },
    date: {
      type: Date,
      required: [true, 'Please add an interview date'],
    },
    time: {
      type: String,
      required: [true, 'Please add an interview time (HH:MM)'],
    },
    type: {
      type: String,
      required: [true, 'Please select an interview type'],
      enum: ['Virtual/Video', 'On-site', 'Phone Call', 'Take-home Assessment'],
    },
    interviewer: {
      type: String,
      default: '',
    },
    meetingUrl: {
      type: String,
      default: '',
    },
    notes: {
      type: String,
      default: '',
    },
    result: {
      type: String,
      enum: ['Passed', 'Failed', 'Pending', 'No Show'],
      default: 'Pending',
    },
  },
  {
    timestamps: true,
  }
);

// Compound index to fetch upcoming interviews chronologically
interviewSchema.index({ userId: 1, date: 1 });

const Interview = mongoose.model('Interview', interviewSchema);
export default Interview;
