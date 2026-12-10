import mongoose from 'mongoose';

/** A saved employer contact. There is no login yet, so a browser picks one of these profiles. */
const employerProfileSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: { type: String, required: true, trim: true, lowercase: true },
    company: { type: String, required: true, trim: true, maxlength: 100 },
  },
  { timestamps: true, collection: 'employer_profiles' },
);

export const EmployerProfile = mongoose.model('EmployerProfile', employerProfileSchema);
