import mongoose from 'mongoose';

const projectSchema = new mongoose.Schema(
  {
    project_id: { type: String, required: true, unique: true, trim: true },
    learner_id: { type: String, required: true, index: true, trim: true },
    title: { type: String, required: true, trim: true },
    track: { type: String, default: 'Unassigned', trim: true },
    summary: { type: String, default: '', trim: true, maxlength: 1000 },
    skills: { type: [String], default: [] },
    repo_url: { type: String, default: null },
    is_synthetic: { type: Boolean, default: false },
  },
  { timestamps: true, collection: 'projects' },
);

export const Project = mongoose.model('Project', projectSchema);
