import mongoose from 'mongoose';
import { AVAILABILITY_STATUSES } from '../config/constants.js';

const learnerSchema = new mongoose.Schema(
  {
    learner_id: { type: String, required: true, unique: true, trim: true },
    full_name: { type: String, required: true, trim: true },
    primary_track: { type: String, default: 'Unassigned', trim: true },
    sprint_completion_rate: { type: Number, default: null, min: 0, max: 100 },
    ai_grader_score: { type: Number, default: null, min: 0, max: 100 },
    top_skills: { type: [String], default: [] },
    skills_normalized: { type: [String], default: [], index: true },
    availability_status: {
      type: String,
      enum: AVAILABILITY_STATUSES,
      default: 'Not Available',
    },
    is_synthetic: { type: Boolean, default: false },
  },
  { timestamps: true, collection: 'learners' },
);

// Supports the dashboard's most common filters without collection scans.
learnerSchema.index({ availability_status: 1, primary_track: 1, ai_grader_score: -1 });

export const Learner = mongoose.model('Learner', learnerSchema);
