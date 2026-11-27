// Supabase Edge Function: gemini-assistant
// Deploy with: supabase functions deploy gemini-assistant
// Set secret with: supabase secrets set GEMINI_API_KEY=your_gemini_api_key

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, apikey, content-type',
}

const ADMIN_ONLY_MODES = new Set(['admin_insights'])

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const apiKey = Deno.env.get('GEMINI_API_KEY')
    if (!apiKey) {
      return jsonResponse(
        { error: 'GEMINI_API_KEY secret is not configured on the server.' },
        500
      )
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY')
    const authHeader = req.headers.get('Authorization')

    if (!supabaseUrl || !supabaseAnonKey) {
      return jsonResponse(
        { error: 'Supabase environment variables are missing in Edge Function.' },
        500
      )
    }

    if (!authHeader) {
      return jsonResponse(
        { error: 'Authentication required. Please sign in to use AI Assistant.' },
        401
      )
    }

    // Verify caller JWT and load authoritative role from public.profiles
    const supabaseClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    })

    const {
      data: { user },
      error: authError,
    } = await supabaseClient.auth.getUser()

    if (authError || !user) {
      return jsonResponse(
        { error: 'Invalid or expired session. Please sign in again.' },
        401
      )
    }

    const { data: profile } = await supabaseClient
      .from('profiles')
      .select('role, full_name, branch')
      .eq('id', user.id)
      .maybeSingle()

    const userRole = profile?.role === 'admin' ? 'admin' : 'student'

    const { action, payload } = await req.json()
    let prompt = ''

    if (action === 'analyze_resume') {
      prompt = [
        'You are PlaceMate AI, a campus placement advisor.',
        'Analyze the following student resume text for campus tech/consulting readiness.',
        'Return strict JSON with keys: readinessScore (number 0-100), detectedSkills (string[]), strengths (string[]), skillGaps (string[]), recommendedRoles (string[]), summary (string).',
        `Target Role Focus: ${payload?.targetRole || 'Software Engineering'}`,
        `Resume Content:\n${String(payload?.resumeText || '').slice(0, 6000)}`,
      ].join('\n\n')
    } else if (action === 'match_companies') {
      prompt = [
        'You are PlaceMate AI. Rank and explain company matches for this student.',
        'Return strict JSON: { "matches": [{ "slug": string, "score": number, "reason": string }] }',
        `Student Profile: ${JSON.stringify(payload?.profile || {})}`,
        `Companies: ${JSON.stringify(payload?.companies || [])}`,
      ].join('\n\n')
    } else if (action === 'career_chat') {
      const mode = String(payload?.mode || 'career_guidance')
      if (ADMIN_ONLY_MODES.has(mode) && userRole !== 'admin') {
        return jsonResponse(
          { error: 'Forbidden: Placement Officer role required for admin insights.' },
          403
        )
      }

      const historyText = Array.isArray(payload?.history)
        ? payload.history
            .slice(-8)
            .map(
              (m) =>
                `${m.role === 'assistant' ? 'Assistant' : 'User'}: ${String(m.content || '').slice(0, 1200)}`
            )
            .join('\n')
        : ''

      prompt = [
        'You are PlaceMate AI, an expert campus placement advisor and technical career coach.',
        `Authenticated User Role: ${userRole}`,
        `Assistant Focus Mode: ${mode}`,
        payload?.userContext
          ? `User Profile Context: ${JSON.stringify(payload.userContext)}`
          : '',
        historyText ? `Recent Conversation:\n${historyText}` : '',
        `Current User Question:\n${String(payload?.message || '').slice(0, 3000)}`,
        'Respond clearly, concisely, and practically. Never invent live job openings or guaranteed salary figures.',
        'Return strict JSON with keys: "reply" (string, well-structured advice), "keyPoints" (string[], 2 to 4 actionable bullets), "followUpQuestions" (string[], 2 to 3 concise follow-up questions).',
      ]
        .filter(Boolean)
        .join('\n\n')
    } else {
      return jsonResponse({ error: `Unsupported action: ${action}` }, 400)
    }

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: 'application/json',
          },
        }),
      }
    )

    const result = await response.json()
    if (!response.ok) {
      return jsonResponse(
        {
          error:
            result?.error?.message ||
            'Gemini API request failed on the Edge Function.',
        },
        response.status
      )
    }

    const rawText =
      result?.candidates?.[0]?.content?.parts?.[0]?.text || '{}'

    return new Response(rawText, {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (error) {
    return jsonResponse(
      { error: error?.message || 'Unexpected Edge Function error' },
      500
    )
  }
})
