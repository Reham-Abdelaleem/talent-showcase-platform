import EmployerSettingsForm from '../components/organisms/EmployerSettingsForm.jsx';

/** Page: employer settings. The form is an organism, so the page only sets the layout. */
export default function SettingsPage() {
  return (
    <div className="narrow-page">
      <h1>Employer settings</h1>
      <p className="muted">These details pre-fill interview requests in this browser only.</p>
      <EmployerSettingsForm />
    </div>
  );
}
