import { EmployerProfile } from '../models/EmployerProfile.js';
import { ApiError } from '../utils/ApiError.js';
import { validateEmployerProfile } from '../utils/validators.js';

const LIST_LIMIT = 50;

const toPublic = (doc) => ({
  id: doc._id.toString(),
  name: doc.name,
  email: doc.email,
  company: doc.company,
  created_at: doc.createdAt,
});

export const employerService = {
  async list() {
    const docs = await EmployerProfile.find({}).sort({ createdAt: -1 }).limit(LIST_LIMIT).lean();
    return docs.map(toPublic);
  },

  async getById(id) {
    const doc = await EmployerProfile.findById(id).lean();
    if (!doc) throw ApiError.notFound('Employer profile not found');
    return toPublic(doc);
  },

  async create(body) {
    const payload = validateEmployerProfile(body);
    const doc = await EmployerProfile.create(payload);
    return toPublic(doc);
  },
};
