/**
 * Footer component for the site.
 */
export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="footer" id="site-footer">
      <div className="footer-inner">
        <p className="footer-text">
          © {year} HivonBlog. Built with Next.js & Supabase. AI-powered summaries by Google Gemini.
        </p>
        <ul className="footer-links">
          <li>
            <a href="/blog">Blog</a>
          </li>
          <li>
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub
            </a>
          </li>
        </ul>
      </div>
    </footer>
  );
}
