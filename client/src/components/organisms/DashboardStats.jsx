import Alert from '../atoms/Alert.jsx';
import StatCard from '../molecules/StatCard.jsx';

/** Organism: the summary row above the results. Shows figures from GET /api/stats only. */
export default function DashboardStats({ state }) {
  if (state.status === 'error') {
    return <Alert title="Could not load summary figures.">{state.error.message}</Alert>;
  }
  const data = state.data;
  return (
    <section className="stats-row" aria-label="Summary">
      <StatCard label="Total learners" value={data?.totalLearners} />
      <StatCard label="Available now" value={data?.availableLearners} hint="Actively interviewing or open to offers" />
      <StatCard label="Projects" value={data?.totalProjects} />
      <StatCard label="Interview requests" value={data?.interviewRequests} />
    </section>
  );
}
