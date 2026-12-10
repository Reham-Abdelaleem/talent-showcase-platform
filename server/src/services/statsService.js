import { Learner } from '../models/Learner.js';
import { Project } from '../models/Project.js';
import { InterviewRequest } from '../models/InterviewRequest.js';

/** Statuses that mean an employer can approach the learner now. */
export const AVAILABLE_STATUSES = Object.freeze(['Actively Interviewing', 'Open to Offers']);

/**
 * Summary counts for the dashboard header. Runs the counts in parallel and
 * uses countDocuments, so no documents are loaded just to be counted.
 */
export const statsService = {
  async getSummary() {
    const [totalLearners, availableLearners, totalProjects, interviewRequests] = await Promise.all([
      Learner.countDocuments({}),
      Learner.countDocuments({ availability_status: { $in: AVAILABLE_STATUSES } }),
      Project.countDocuments({}),
      InterviewRequest.countDocuments({}),
    ]);
    return { totalLearners, availableLearners, totalProjects, interviewRequests };
  },
};
