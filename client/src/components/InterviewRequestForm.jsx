import { useState } from 'react';
import { api, HttpError } from '../api/client.js';
import { readEmployerProfile } from '../utils/employerProfile.js';

/**
 * Uncontrolled interview request form. Employer details are pre-filled from the
 * settings saved in this browser; the parent passes learnerId as a key so the form
 * resets when the viewed learner changes.
 */
export default function InterviewRequestForm({ learnerId }) {
  const [profile] = useState(readEmployerProfile);
  const [phase, setPhase] = useState({ status: 'idle', message: '', fieldErrors: {} });

  const handleSubmit = async (event) => {
    event.preventDefault();
    // Capture the form now: event.currentTarget is null once the await below resolves.
    const form = event.currentTarget;
    const data = new FormData(form);
    setPhase({ status: 'sending', message: '', fieldErrors: {} });

    try {
      const created = await api.createInterviewRequest({
        learner_id: learnerId,
        employer_name: String(data.get('employer_name') ?? ''),
        employer_email: String(data.get('employer_email') ?? ''),
        company: String(data.get('company') ?? ''),
        message: String(data.get('message') ?? ''),
        preferred_window: String(data.get('preferred_window') ?? ''),
      });
      form.reset();
      setPhase({ status: 'sent', message: `Request ${created.id.slice(-6)} sent. The partnerships team will follow up.`, fieldErrors: {} });
    } catch (error) {
      const fieldErrors = error instanceof HttpError && Array.isArray(error.details)
        ? Object.fromEntries(error.details.map((d) => [d.field, d.message]))
        : {};
      setPhase({ status: 'error', message: error.message || 'Could not send the request.', fieldErrors });
    }
  };

  return (
    <form className="card interview-form" onSubmit={handleSubmit} aria-label="Request an interview">
      <h2>Request an interview</h2>

      <div className="grid-2">
        <label className="field">
          <span>Your name</span>
          <input name="employer_name" defaultValue={profile.employer_name} required maxLength={100} />
          {phase.fieldErrors.employer_name && <small className="error">{phase.fieldErrors.employer_name}</small>}
        </label>
        <label className="field">
          <span>Work email</span>
          <input name="employer_email" type="email" defaultValue={profile.employer_email} required />
          {phase.fieldErrors.employer_email && <small className="error">{phase.fieldErrors.employer_email}</small>}
        </label>
      </div>

      <label className="field">
        <span>Company</span>
        <input name="company" defaultValue={profile.company} required maxLength={100} />
        {phase.fieldErrors.company && <small className="error">{phase.fieldErrors.company}</small>}
      </label>

      <label className="field">
        <span>Preferred times (optional)</span>
        <input name="preferred_window" maxLength={200} placeholder="e.g. Sunday to Tuesday mornings, Cairo time" />
      </label>

      <label className="field">
        <span>Message (optional)</span>
        <textarea name="message" rows={4} maxLength={1000} placeholder="Role, team and what you would like to discuss" />
        {phase.fieldErrors.message && <small className="error">{phase.fieldErrors.message}</small>}
      </label>

      <div className="form-actions">
        <button type="submit" className="btn primary" disabled={phase.status === 'sending'}>
          {phase.status === 'sending' ? 'Sending…' : 'Send request'}
        </button>
        {phase.message && (
          <p role="status" className={phase.status === 'error' ? 'error' : 'success'}>{phase.message}</p>
        )}
      </div>
    </form>
  );
}
