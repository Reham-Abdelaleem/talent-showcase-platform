import Button from '../atoms/Button.jsx';

/** Molecule: previous/next controls with a "Page x of y" label. */
export default function Pagination({ page, totalPages, onPageChange }) {
  return (
    <nav className="pager" aria-label="Pagination">
      <Button disabled={page <= 1} onClick={() => onPageChange(page - 1)}>Previous</Button>
      <span>Page {page} of {totalPages}</span>
      <Button disabled={page >= totalPages} onClick={() => onPageChange(page + 1)}>Next</Button>
    </nav>
  );
}
