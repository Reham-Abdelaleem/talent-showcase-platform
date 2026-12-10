import { Learner } from '../models/Learner.js';
import { Project } from '../models/Project.js';
import { ApiError } from '../utils/ApiError.js';
import { paginate, rankCandidates } from '../utils/talentMatching.js';
import { validateStatusUpdate } from '../utils/validators.js';

const LIST_PROJECTION = {
  _id: 0,
  learner_id: 1,
  full_name: 1,
  primary_track: 1,
  sprint_completion_rate: 1,
  ai_grader_score: 1,
  top_skills: 1,
  skills_normalized: 1,
  availability_status: 1,
  is_synthetic: 1,
};

/** Builds the Mongo prefilter. Skill matching is also re-checked in JS for scoring. */
export function buildLearnerFilter({ skills, mode, status, track, minScore }) {
  const filter = {};
  if (skills.length) {
    filter.skills_normalized = mode === 'any' ? { $in: skills } : { $all: skills };
  }
  if (status) filter.availability_status = status;
  if (track) filter.primary_track = track;
  if (minScore !== null && minScore !== undefined) filter.ai_grader_score = { $gte: minScore };
  return filter;
}

/** Strips internal fields before a learner leaves the API. */
const toPublicLearner = ({ skills_normalized, ...learner }) => learner;

export const learnerService = {
  async searchLearners(criteria) {
    const docs = await Learner.find(buildLearnerFilter(criteria), LIST_PROJECTION).lean();
    const ranked = rankCandidates(docs, criteria.skills, criteria.mode);
    const page = paginate(ranked, criteria.page, criteria.limit);
    return { ...page, items: page.items.map(toPublicLearner) };
  },

  async getLearnerById(learnerId) {
    const learner = await Learner.findOne({ learner_id: learnerId }, { _id: 0 }).lean();
    if (!learner) throw ApiError.notFound(`Learner ${learnerId} not found`);
    const projects = await Project.find({ learner_id: learnerId }, { _id: 0 }).sort({ title: 1 }).lean();
    return { ...toPublicLearner(learner), projects };
  },

  async updateAvailability(learnerId, body) {
    const update = validateStatusUpdate(body);
    const learner = await Learner.findOneAndUpdate(
      { learner_id: learnerId },
      { $set: update },
      { new: true, projection: { _id: 0, learner_id: 1, availability_status: 1 }, lean: true },
    );
    if (!learner) throw ApiError.notFound(`Learner ${learnerId} not found`);
    return learner;
  },

  async getMeta() {
    const [tracks, statuses, skills] = await Promise.all([
      Learner.distinct('primary_track'),
      Learner.distinct('availability_status'),
      Learner.distinct('skills_normalized'),
    ]);
    return {
      tracks: tracks.sort(),
      statuses: statuses.sort(),
      skills: skills.sort(),
    };
  },
};
