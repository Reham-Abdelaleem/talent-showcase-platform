import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api/client.js';
import { useAsync } from '../hooks/useAsync.js';
import { criteriaFromParams, toQueryString } from '../utils/query.js';
import SidebarTemplate from '../components/templates/SidebarTemplate.jsx';
import SearchPanel from '../components/organisms/SearchPanel.jsx';
import LearnerResults from '../components/organisms/LearnerResults.jsx';
import DashboardStats from '../components/organisms/DashboardStats.jsx';

/** Page: owns the data (filter options and search results) and passes it to the template. */
export default function DashboardPage() {
  const [params, setParams] = useSearchParams();

  // Derived from the URL, so filters survive reloads and can be shared as links.
  const criteria = useMemo(() => criteriaFromParams(params), [params]);
  const queryString = toQueryString(criteria);
  const filterKey = toQueryString({ ...criteria, page: '' });

  const meta = useAsync((signal) => api.getMeta(signal), []);
  const stats = useAsync((signal) => api.getStats(signal), []);
  const results = useAsync((signal) => api.searchLearners(queryString, signal), [queryString]);

  const options = meta.data ?? { tracks: [], statuses: [], skills: [] };

  const applyFilters = (next) => setParams(toQueryString({ ...next, page: 1 }));
  const goToPage = (page) => {
    setParams(toQueryString({ ...criteria, page }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <SidebarTemplate
      sidebar={
        <SearchPanel
          key={filterKey}
          initial={criteria}
          options={options}
          onSubmit={applyFilters}
          onClear={() => setParams({})}
        />
      }
    >
      <DashboardStats state={stats} />
      <LearnerResults state={results} onPageChange={goToPage} />
    </SidebarTemplate>
  );
}
