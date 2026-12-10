import Badge from '../atoms/Badge.jsx';

/** Molecule: "NN% match" label shown on a card when the search has skills. */
export default function MatchBadge({ percent }) {
  return (
    <Badge className="match-badge" aria-label={`${percent}% skill match`}>
      {percent}% match
    </Badge>
  );
}
