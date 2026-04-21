import Link from 'next/link';

/**
 * Pagination component using URL search params.
 * Pages are shareable and SEO-friendly.
 *
 * @param {{ currentPage: number, totalPages: number, basePath: string, searchParams: object }} props
 */
export default function Pagination({ currentPage, totalPages, basePath = '/blog', searchParams = {} }) {
  if (totalPages <= 1) return null;

  const createPageUrl = (page) => {
    const params = new URLSearchParams();
    // Preserve existing search params
    Object.entries(searchParams).forEach(([key, value]) => {
      if (key !== 'page' && value) {
        params.set(key, value);
      }
    });
    if (page > 1) {
      params.set('page', page.toString());
    }
    const queryString = params.toString();
    return `${basePath}${queryString ? `?${queryString}` : ''}`;
  };

  // Generate page numbers to display
  const getPageNumbers = () => {
    const pages = [];
    const maxVisible = 5;

    let start = Math.max(1, currentPage - Math.floor(maxVisible / 2));
    let end = Math.min(totalPages, start + maxVisible - 1);

    // Adjust start if we're near the end
    if (end - start < maxVisible - 1) {
      start = Math.max(1, end - maxVisible + 1);
    }

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    return pages;
  };

  return (
    <nav className="pagination" id="pagination" aria-label="Page navigation">
      {/* Previous button */}
      {currentPage > 1 ? (
        <Link
          href={createPageUrl(currentPage - 1)}
          className="pagination-btn"
          aria-label="Previous page"
        >
          ←
        </Link>
      ) : (
        <span className="pagination-btn" aria-disabled="true" style={{ opacity: 0.3, cursor: 'not-allowed' }}>
          ←
        </span>
      )}

      {/* Page numbers */}
      {getPageNumbers().map((page) => (
        <Link
          key={page}
          href={createPageUrl(page)}
          className={`pagination-btn ${page === currentPage ? 'active' : ''}`}
          aria-label={`Page ${page}`}
          aria-current={page === currentPage ? 'page' : undefined}
        >
          {page}
        </Link>
      ))}

      {/* Next button */}
      {currentPage < totalPages ? (
        <Link
          href={createPageUrl(currentPage + 1)}
          className="pagination-btn"
          aria-label="Next page"
        >
          →
        </Link>
      ) : (
        <span className="pagination-btn" aria-disabled="true" style={{ opacity: 0.3, cursor: 'not-allowed' }}>
          →
        </span>
      )}
    </nav>
  );
}
