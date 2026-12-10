import { useRef } from 'react';

/**
 * Uncontrolled search form: inputs keep their own DOM state and are read once on submit,
 * so typing does not re-render the page. The `key` prop from the parent forces a fresh
 * form whenever the applied filters change externally, such as on Clear.
 */
export default function SearchForm({ initial, trackOptions, statusOptions, skillOptions, onSubmit, onClear }) {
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

      <label className="field">
        <span>Required skills (comma separated)</span>
        <input
          name="skills"
          list="skill-options"
          defaultValue={initial.skills}
          placeholder="e.g. React, Node.js"
          autoComplete="off"
        />
        <datalist id="skill-options">
          {skillOptions.map((skill) => (
            <option key={skill} value={skill} />
          ))}
        </datalist>
      </label>

      <fieldset className="field">
        <legend>Skill match</legend>
        <label className="inline">
          <input type="radio" name="mode" value="all" defaultChecked={initial.mode !== 'any'} />
          Has all skills
        </label>
        <label className="inline">
          <input type="radio" name="mode" value="any" defaultChecked={initial.mode === 'any'} />
          Has any skill
        </label>
      </fieldset>

      <label className="field">
        <span>Track</span>
        <select name="track" defaultValue={initial.track}>
          <option value="">All tracks</option>
          {trackOptions.map((track) => (
            <option key={track} value={track}>{track}</option>
          ))}
        </select>
      </label>

      <label className="field">
        <span>Availability</span>
        <select name="status" defaultValue={initial.status}>
          <option value="">Any status</option>
          {statusOptions.map((status) => (
            <option key={status} value={status}>{status}</option>
          ))}
        </select>
      </label>

      <label className="field">
        <span>Minimum AI grader score</span>
        <input
          name="minScore"
          type="number"
          min="0"
          max="100"
          step="1"
          defaultValue={initial.minScore}
          placeholder="0 to 100"
        />
      </label>

      <div className="form-actions">
        <button type="submit" className="btn primary">Apply filters</button>
        <button type="button" className="btn" onClick={onClear}>Clear</button>
      </div>
    </form>
  );
}
