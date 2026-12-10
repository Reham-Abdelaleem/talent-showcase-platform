import Badge from '../atoms/Badge.jsx';
import SkillChips from '../molecules/SkillChips.jsx';

/** Organism: the graduate's capstone projects. Synthetic samples are tagged. */
export default function ProjectList({ projects }) {
  return (
    <section className="card">
      <h2>Capstone projects</h2>
      {projects.length === 0 && <p className="muted">No projects recorded for this graduate.</p>}
      {projects.map((project) => (
        <article key={project.project_id} className="project">
          <h3>
            {project.title}
            {project.is_synthetic && <Badge className="tag">sample data</Badge>}
          </h3>
          <p>{project.summary}</p>
          <SkillChips skills={project.skills} label="Project skills" />
        </article>
      ))}
    </section>
  );
}
