import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api/client.js';
import { useAsync } from '../hooks/useAsync.js';
import DetailTemplate from '../components/templates/DetailTemplate.jsx';
import Alert from '../components/atoms/Alert.jsx';
import LearnerProfileHeader from '../components/organisms/LearnerProfileHeader.jsx';
import ProjectList from '../components/organisms/ProjectList.jsx';
import InterviewRequestForm from '../components/organisms/InterviewRequestForm.jsx';

/** Page: loads one learner and wires the status change to the API. */
export default function LearnerDetailPage() {
  const { learnerId } = useParams();
  const [refreshToken, setRefreshToken] = useState(0);
  const [saving, setSaving] = useState({ busy: false, error: '' });

  const learner = useAsync((signal) => api.getLearner(learnerId, signal), [learnerId, refreshToken]);

  const handleStatusChange = async (status) => {
    setSaving({ busy: true, error: '' });
    try {
      await api.updateStatus(learnerId, status);
      setRefreshToken((token) => token + 1);
      setSaving({ busy: false, error: '' });
    } catch (error) {
      setSaving({ busy: false, error: error.message });
    }
  };

  // Show the full-page loader only on first load; refreshes keep the form state intact.
  if (learner.status === 'loading' && !learner.data) {
    return <p className="muted">Loading profile…</p>;
  }

  if (learner.status === 'error') {
    return (
      <DetailTemplate>
        <Alert title={learner.error.status === 404 ? 'Graduate not found.' : 'Could not load this profile.'}>
          <Link to="/">Back to talent search</Link>
        </Alert>
      </DetailTemplate>
    );
  }

  const profile = learner.data;

  return (
    <DetailTemplate>
      <LearnerProfileHeader profile={profile} onStatusChange={handleStatusChange} saving={saving} />
      <ProjectList projects={profile.projects} />
      <InterviewRequestForm key={learnerId} learnerId={learnerId} />
    </DetailTemplate>
  );
}
