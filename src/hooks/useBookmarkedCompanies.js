import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '../context/useAuth'
import { supabase } from '../lib/supabase'

const STORAGE_KEY = 'placemate_saved_companies'

function readSavedFromStorage() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

/**
 * Manages bookmarked company slugs.
 * Syncs with Supabase `saved_companies` when authenticated with Supabase,
 * and uses local browser storage only when running in local dev preview mode.
 */
export function useBookmarkedCompanies() {
  const { user, isDemoSession, isSupabaseConfigured } = useAuth()
  const useSupabaseBookmarks = Boolean(
    isSupabaseConfigured && supabase && user && !isDemoSession
  )

  const [savedSlugs, setSavedSlugs] = useState(() =>
    useSupabaseBookmarks ? [] : readSavedFromStorage()
  )
  const [bookmarkError, setBookmarkError] = useState('')

  useEffect(() => {
    if (!useSupabaseBookmarks) return

    let active = true
    supabase
      .from('saved_companies')
      .select('company_slug')
      .eq('user_id', user.id)
      .then(({ data, error }) => {
        if (!active) return
        if (error) {
          setBookmarkError(error.message)
          return
        }
        setSavedSlugs((data || []).map((r) => r.company_slug))
      })

    return () => {
      active = false
    }
  }, [useSupabaseBookmarks, user])

  useEffect(() => {
    if (useSupabaseBookmarks || isSupabaseConfigured) return
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(savedSlugs))
    } catch {
      // Ignore storage errors
    }
  }, [savedSlugs, useSupabaseBookmarks, isSupabaseConfigured])

  const toggleBookmark = useCallback(
    async (slug) => {
      setBookmarkError('')

      if (isSupabaseConfigured && (!user || isDemoSession)) {
        setBookmarkError('Please sign in to save companies to your account.')
        return
      }

      const exists = savedSlugs.includes(slug)
      setSavedSlugs((prev) =>
        exists ? prev.filter((item) => item !== slug) : [...prev, slug]
      )

      if (useSupabaseBookmarks) {
        const result = exists
          ? await supabase
              .from('saved_companies')
              .delete()
              .eq('user_id', user.id)
              .eq('company_slug', slug)
          : await supabase.from('saved_companies').insert({
              user_id: user.id,
              company_slug: slug,
            })

        if (result.error) {
          // Revert optimistic state on failure
          setSavedSlugs((prev) =>
            exists ? [...prev, slug] : prev.filter((item) => item !== slug)
          )
          setBookmarkError(result.error.message)
        }
      }
    },
    [savedSlugs, useSupabaseBookmarks, isSupabaseConfigured, user, isDemoSession]
  )

  const isBookmarked = useCallback(
    (slug) => savedSlugs.includes(slug),
    [savedSlugs]
  )

  return {
    savedSlugs,
    toggleBookmark,
    isBookmarked,
    bookmarkError,
    storageMode: useSupabaseBookmarks
      ? 'supabase'
      : isSupabaseConfigured
        ? 'auth-required'
        : 'local',
  }
}
