import { useRef } from 'react';
import Button from '../atoms/Button.jsx';
import FormField from '../molecules/FormField.jsx';
import RadioGroup from '../molecules/RadioGroup.jsx';

/**
 * Organism: the filter form on the dashboard.
 * Uncontrolled: inputs keep their own state and are read once on submit.
 * The parent sets `key` so the form resets when filters change from outside (Clear).
 */
export default function SearchPanel({ initial, options, onSubmit, onClear }) {
  const formRef = useRef(null);

  const handleSubmit = (event) => {
    event.preventDefault();
    const data = new FormData(formRef.current);
    onSubmit({
      skills: String(data.get('skills') ?? '').trim(),
      mode: data.get('mode') === 'any' ? 'any' : 'all',
      track: String(data.get('track') ?? ''),
      status: String(data.get('status') ?? ''),
      minScore: String(data.get('minScore') ?? '').trim(),
    });
  };

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="card search-form" aria-label="Search graduates">
      <h2>Filter graduates</h2>

      <FormField label="Required skills (comma separated)">
        <input
          name="skills"
          list="skill-options"
          defaultValue={initial.skills}
          placeholder="e.g. React, Node.js"
          autoComplete="off"
        />
        <datalist id="skill-options">
          {options.skills.slice(0, 100).map((skill) => (
            <option key={skill} value={skill} />
          ))}
        </datalist>
      </FormField>

      <RadioGroup
        legend="Skill match"
        name="mode"
        defaultValue={initial.mode}
        options={[
          { value: 'all', label: 'Has all skills' },
          { value: 'any', label: 'Has any skill' },
        ]}
      />

      <FormField label="Track">
        <select name="track" defaultValue={initial.track}>
          <option value="">All tracks</option>
          {options.tracks.map((track) => (
            <option key={track} value={track}>{track}</option>
          ))}
        </select>
      </FormField>

      <FormField label="Availability">
        <select name="status" defaultValue={initial.status}>
          <option value="">Any status</option>
          {options.statuses.map((status) => (
            <option key={status} value={status}>{status}</option>
          ))}
        </select>
      </FormField>

      <FormField label="Minimum AI grader score">
        <input name="minScore" type="number" min="0" max="100" step="1" defaultValue={initial.minScore} placeholder="0 to 100" />
      </FormField>

      <div className="form-actions">
        <Button type="submit" variant="primary">Apply filters</Button>
        <Button onClick={onClear}>Clear</Button>
      </div>
    </form>
  );
}
