import { InterviewRequest } from '../models/InterviewRequest.js';
import { Learner } from '../models/Learner.js';
import { ApiError } from '../utils/ApiError.js';
import { validateInterviewRequest } from '../utils/validators.js';

export const interviewService = {
  async createRequest(body) {
    const payload = validateInterviewRequest(body);

    const learnerExists = await Learner.exists({ learner_id: payload.learner_id });
    if (!learnerExists) throw ApiError.notFound(`Learner ${payload.learner_id} not found`);

    const created = await InterviewRequest.create(payload);
    return {
      id: created._id.toString(),
      learner_id: created.learner_id,
      status: created.status,
      created_at: created.createdAt,
    };
  },
};
