import { useCallback, useEffect, useState } from 'react'
import { isSupabaseConfigured, supabase } from '../lib/supabase'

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
 * Syncs with Supabase `saved_companies` when configured & signed in,
 * and persists in browser localStorage in preview mode.
 */
export function useBookmarkedCompanies() {
  const [savedSlugs, setSavedSlugs] = useState(readSavedFromStorage)
  const [supabaseUserId, setSupabaseUserId] = useState(null)

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return

    let active = true

    supabase.auth.getUser().then(async ({ data }) => {
      const uid = data?.user?.id || null
      if (!active || !uid) return
      setSupabaseUserId(uid)

      const { data: rows } = await supabase
        .from('saved_companies')
        .select('company_slug')
        .eq('user_id', uid)

      if (active && Array.isArray(rows)) {
        setSavedSlugs(rows.map((r) => r.company_slug))
      }
    })

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (supabaseUserId) return
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(savedSlugs))
    } catch {
      // Ignore storage quota/private mode errors safely
    }
  }, [savedSlugs, supabaseUserId])

  const toggleBookmark = useCallback(
    async (slug) => {
      const exists = savedSlugs.includes(slug)
      setSavedSlugs((prev) =>
        exists ? prev.filter((item) => item !== slug) : [...prev, slug]
      )

      if (isSupabaseConfigured && supabase && supabaseUserId) {
        if (exists) {
          await supabase
            .from('saved_companies')
            .delete()
            .eq('user_id', supabaseUserId)
            .eq('company_slug', slug)
        } else {
          await supabase.from('saved_companies').insert({
            user_id: supabaseUserId,
            company_slug: slug,
          })
        }
      }
    },
    [savedSlugs, supabaseUserId]
  )

  const isBookmarked = useCallback(
    (slug) => savedSlugs.includes(slug),
    [savedSlugs]
  )

  return {
    savedSlugs,
    toggleBookmark,
    isBookmarked,
    storageMode:
      isSupabaseConfigured && supabaseUserId ? 'supabase' : 'local',
  }
}
