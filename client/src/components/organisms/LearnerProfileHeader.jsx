import { display } from '../../utils/format.js';
import FormField from '../molecules/FormField.jsx';
import Stat from '../molecules/Stat.jsx';
import StatusBadge from '../molecules/StatusBadge.jsx';
import SkillChips from '../molecules/SkillChips.jsx';

const STATUS_OPTIONS = ['Actively Interviewing', 'Open to Offers', 'Employed', 'Not Available'];

/** Organism: the top card of a profile: identity, scores, skills and the internal status control. */
export default function LearnerProfileHeader({ profile, onStatusChange, saving }) {
  return (
    <section className="card">
      <div className="learner-card-head">
        <div>
          <h1>{profile.full_name}</h1>
          <p className="muted">{profile.primary_track} · {profile.learner_id}</p>
        </div>
        <StatusBadge status={profile.availability_status} />
      </div>

      <dl className="stats">
        <Stat label="AI grader score">{display(profile.ai_grader_score)}</Stat>
        <Stat label="Sprint completion">{display(profile.sprint_completion_rate, '%')}</Stat>
      </dl>

      <h2>Skills</h2>
      <SkillChips skills={profile.top_skills} />

      <FormField label="Update availability (internal)" className="field narrow" error={saving.error}>
        <select
          value={profile.availability_status}
          onChange={(event) => onStatusChange(event.target.value)}
          disabled={saving.busy}
        >
          {STATUS_OPTIONS.map((status) => (
            <option key={status} value={status}>{status}</option>
          ))}
        </select>
      </FormField>
    </section>
  );
}
