import { useCallback, useEffect, useState } from 'react'
import {
  getDemoBookmarks,
  saveDemoBookmarks,
} from '../services/placementService'

/**
 * Manages bookmarked company slugs in localStorage for the demonstration workspace.
 */
export function useBookmarkedCompanies() {
  const [savedSlugs, setSavedSlugs] = useState(() => getDemoBookmarks())

  useEffect(() => {
    saveDemoBookmarks(savedSlugs)
  }, [savedSlugs])

  const toggleBookmark = useCallback((slug) => {
    setSavedSlugs((prev) =>
      prev.includes(slug)
        ? prev.filter((item) => item !== slug)
        : [...prev, slug]
    )
  }, [])

  const isBookmarked = useCallback(
    (slug) => savedSlugs.includes(slug),
    [savedSlugs]
  )

  return {
    savedSlugs,
    toggleBookmark,
    isBookmarked,
    bookmarkError: '',
    storageMode: 'localStorage',
  }
}
