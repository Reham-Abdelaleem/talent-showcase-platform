import mongoose from 'mongoose';
import { INTERVIEW_STATUSES } from '../config/constants.js';

const interviewRequestSchema = new mongoose.Schema(
  {
    learner_id: { type: String, required: true, index: true },
    employer_name: { type: String, required: true, trim: true },
    employer_email: { type: String, required: true, trim: true, lowercase: true },
    company: { type: String, required: true, trim: true },
    message: { type: String, default: '', trim: true },
    preferred_window: { type: String, default: '', trim: true },
    status: { type: String, enum: INTERVIEW_STATUSES, default: 'requested' },
  },
  { timestamps: true, collection: 'interview_requests' },
);

export const InterviewRequest = mongoose.model('InterviewRequest', interviewRequestSchema);
