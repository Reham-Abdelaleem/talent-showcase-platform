import { useState } from 'react';
import {
  EMPTY_PROFILE,
  clearEmployerProfile,
  readEmployerProfile,
  saveEmployerProfile,
} from '../../utils/employerProfile.js';
import Button from '../atoms/Button.jsx';
import FormField from '../molecules/FormField.jsx';

/**
 * Organism: the employer details form. Saves to this browser only.
 * Inputs are uncontrolled, so a reset remounts the form with `formKey` to show the empty values.
 */
export default function EmployerSettingsForm() {
  // Lazy initializer reads storage once on mount instead of on every render.
  const [profile, setProfile] = useState(readEmployerProfile);
  const [formKey, setFormKey] = useState(0);
  const [notice, setNotice] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const next = {
      employer_name: String(data.get('employer_name') ?? '').trim(),
      employer_email: String(data.get('employer_email') ?? '').trim(),
      company: String(data.get('company') ?? '').trim(),
    };
    const saved = saveEmployerProfile(next);
    if (saved) setProfile(next);
    setNotice(saved ? 'Saved in this browser.' : 'Could not save: browser storage is unavailable.');
  };

  const handleClear = () => {
    const confirmed = window.confirm('Clear the employer details saved in this browser? This does not delete interview requests.');
    if (!confirmed) return;
    const cleared = clearEmployerProfile();
    setProfile({ ...EMPTY_PROFILE });
    setFormKey((key) => key + 1);
    setNotice(cleared ? 'Employer details cleared from this browser.' : 'Could not clear: browser storage is unavailable.');
  };

  return (
    <form key={formKey} className="card" onSubmit={handleSubmit} aria-label="Employer settings">
      <FormField label="Contact name">
        <input name="employer_name" defaultValue={profile.employer_name} maxLength={100} />
      </FormField>
      <FormField label="Work email">
        <input name="employer_email" type="email" defaultValue={profile.employer_email} />
      </FormField>
      <FormField label="Company">
        <input name="company" defaultValue={profile.company} maxLength={100} />
      </FormField>
      <div className="form-actions">
        <Button type="submit" variant="primary">Save settings</Button>
        <Button onClick={handleClear}>Clear saved details</Button>
        {notice && <p role="status" className="muted">{notice}</p>}
      </div>
    </form>
  );
}