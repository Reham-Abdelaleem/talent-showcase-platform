import Badge from '../atoms/Badge.jsx';
import { slugify } from '../../utils/format.js';

/** Molecule: availability status with its colour, e.g. "Actively Interviewing". */
export default function StatusBadge({ status }) {
  return <Badge className={`status status-${slugify(status)}`}>{status}</Badge>;
}
