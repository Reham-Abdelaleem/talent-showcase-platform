import Chip from '../atoms/Chip.jsx';

/** Molecule: a list of skill chips. Skills in `hitSkills` (lower-case) are highlighted. */
export default function SkillChips({ skills, hitSkills = [], label = 'Skills' }) {
  return (
    <ul className="chips" aria-label={label}>
      {skills.map((skill) => (
        <li key={skill}>
          <Chip hit={hitSkills.includes(skill.toLowerCase())}>{skill}</Chip>
        </li>
      ))}
    </ul>
  );
}
