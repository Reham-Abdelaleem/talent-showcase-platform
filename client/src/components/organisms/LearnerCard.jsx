import { Link } from 'react-router-dom';
import { display } from '../../utils/format.js';
import Stat from '../molecules/Stat.jsx';
import StatusBadge from '../molecules/StatusBadge.jsx';
import MatchBadge from '../molecules/MatchBadge.jsx';
import SkillChips from '../molecules/SkillChips.jsx';

/** Organism: one graduate in the results grid. Shows match info when the search has skills. */
export default function LearnerCard({ learner }) {
  const {
    learner_id: id,
    full_name,
    primary_track,
    ai_grader_score,
    sprint_completion_rate,
    top_skills = [],
    availability_status,
    matchPercent,
    matchedSkills = [],
    missingSkills = [],
  } = learner;

  return (
    <article className="card learner-card">
      <div className="learner-card-head">
        <div>
          <h3><Link to={`/learners/${encodeURIComponent(id)}`}>{full_name}</Link></h3>
          <p className="muted">{primary_track}</p>
        </div>
        {matchPercent !== null && matchPercent !== undefined && <MatchBadge percent={matchPercent} />}
      </div>

      <dl className="stats">
        <Stat label="AI grader">{display(ai_grader_score)}</Stat>
        <Stat label="Completion">{display(sprint_completion_rate, '%')}</Stat>
        <Stat label="Status"><StatusBadge status={availability_status} /></Stat>
      </dl>

      <SkillChips skills={top_skills} hitSkills={matchedSkills} />

      {missingSkills.length > 0 && <p className="muted small">Missing: {missingSkills.join(', ')}</p>}
    </article>
  );
}
