'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useState, useEffect, useCallback } from 'react';

/**
 * Debounced search bar that updates URL search params.
 * Search is shareable via URL.
 */
export default function SearchBar() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('search') || '');

  // Debounce search — only update URL after 400ms of inactivity
  const debounce = useCallback((fn, delay) => {
    let timeoutId;
    return (...args) => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => fn(...args), delay);
    };
  }, []);

  const updateSearch = useCallback(
    debounce((value) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value) {
        params.set('search', value);
        params.delete('page'); // Reset page on new search
      } else {
        params.delete('search');
      }
      router.push(`/blog?${params.toString()}`);
    }, 400),
    [searchParams, router]
  );

  const handleChange = (e) => {
    const value = e.target.value;
    setQuery(value);
    updateSearch(value);
  };

  return (
    <div className="search-bar" id="search-bar">
      <span className="search-icon">🔍</span>
      <input
        type="text"
        className="search-input"
        placeholder="Search posts by title or content..."
        value={query}
        onChange={handleChange}
        id="search-input"
      />
    </div>
  );
}
