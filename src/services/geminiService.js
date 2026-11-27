import { isSupabaseConfigured, supabase } from '../lib/supabase'

async function invokeGeminiAssistant(action, payload) {
  if (!isSupabaseConfigured || !supabase) {
    return {
      error:
        'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to connect to the gemini-assistant Edge Function.',
    }
  }

  const {
    data: { session },
  } = await supabase.auth.getSession()

  if (!session) {
    return {
      error: 'Please sign in to use the PlaceMate AI Assistant.',
    }
  }

  try {
    const { data, error } = await supabase.functions.invoke(
      'gemini-assistant',
      {
        body: { action, payload },
      }
    )

    if (error) {
      return {
        error:
          error.message ||
          'Unable to reach the gemini-assistant Edge Function.',
      }
    }

    const parsed = typeof data === 'string' ? JSON.parse(data) : data

    if (!parsed || parsed.error) {
      return {
        error:
          parsed?.error || 'Gemini AI returned an empty or invalid response.',
      }
    }

    return { data: parsed }
  } catch (err) {
    return {
      error:
        err?.message ||
        'An unexpected error occurred while calling Gemini AI.',
    }
  }
}

/**
 * Calls the deployed `gemini-assistant` Edge Function for resume analysis.
 * Never fabricates fake AI responses on failure.
 */
export async function analyzeResumeWithAi({ resumeText, targetRole }) {
  const result = await invokeGeminiAssistant('analyze_resume', {
    resumeText,
    targetRole,
  })
  if (result.error) {
    return { error: result.error }
  }
  return { mode: 'gemini', ...result.data }
}

/**
 * Calls `gemini-assistant` to rank & explain company matches for a student profile.
 */
export async function matchCompaniesWithAi({ profile, companies }) {
  const result = await invokeGeminiAssistant('match_companies', {
    profile,
    companies,
  })
  if (result.error) {
    return { error: result.error }
  }
  return {
    mode: 'gemini',
    matches: Array.isArray(result.data?.matches) ? result.data.matches : [],
  }
}

/**
 * Sends a conversational career, interview prep, skill gap, or placement query
 * to the deployed `gemini-assistant` Edge Function.
 */
export async function sendCareerChatMessage({
  mode,
  message,
  history,
  userContext,
}) {
  const result = await invokeGeminiAssistant('career_chat', {
    mode,
    message,
    history,
    userContext,
  })
  if (result.error) {
    return { error: result.error }
  }
  return {
    mode: 'gemini',
    reply: result.data?.reply || '',
    keyPoints: Array.isArray(result.data?.keyPoints)
      ? result.data.keyPoints
      : [],
    followUpQuestions: Array.isArray(result.data?.followUpQuestions)
      ? result.data.followUpQuestions
      : [],
  }
}

export function isGeminiProxyConfigured() {
  return Boolean(isSupabaseConfigured)
}
