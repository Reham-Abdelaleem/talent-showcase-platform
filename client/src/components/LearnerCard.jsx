import { Link } from 'react-router-dom';

const display = (value, suffix = '') => (value === null || value === undefined ? '—' : `${value}${suffix}`);

export default function LearnerCard({ learner }) {
  const { learner_id: id, full_name, primary_track, ai_grader_score, sprint_completion_rate, top_skills = [], availability_status, matchPercent, matchedSkills = [], missingSkills = [] } = learner;

  return (
    <article className="card learner-card">
      <div className="learner-card-head">
        <div>
          <h3><Link to={`/learners/${encodeURIComponent(id)}`}>{full_name}</Link></h3>
          <p className="muted">{primary_track}</p>
        </div>
        {matchPercent !== null && matchPercent !== undefined && (
          <span className="match-badge" aria-label={`${matchPercent}% skill match`}>{matchPercent}% match</span>
        )}
      </div>

      <dl className="stats">
        <div><dt>AI grader</dt><dd>{display(ai_grader_score)}</dd></div>
        <div><dt>Completion</dt><dd>{display(sprint_completion_rate, '%')}</dd></div>
        <div><dt>Status</dt><dd><span className={`status status-${slugify(availability_status)}`}>{availability_status}</span></dd></div>
      </dl>

      <ul className="chips" aria-label="Skills">
        {top_skills.map((skill) => (
          <li key={skill} className={matchedSkills.includes(skill.toLowerCase()) ? 'chip chip-hit' : 'chip'}>{skill}</li>
        ))}
      </ul>

      {missingSkills.length > 0 && (
        <p className="muted small">Missing: {missingSkills.join(', ')}</p>
      )}
    </article>
  );
}

export function slugify(value) {
  return String(value ?? 'unknown').toLowerCase().replace(/[^a-z0-9]+/g, '-');
}
