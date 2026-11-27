// Supabase Edge Function: gemini-assistant
// Deploy with: supabase functions deploy gemini-assistant
// Set secret with: supabase secrets set GEMINI_API_KEY=your_gemini_api_key

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const apiKey = Deno.env.get('GEMINI_API_KEY')
    if (!apiKey) {
      return new Response(
        JSON.stringify({
          error: 'GEMINI_API_KEY secret is not configured on the server.',
        }),
        {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      )
    }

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
        'Return strict JSON: { matches: [{ slug, score, reason }] }',
        `Student Profile: ${JSON.stringify(payload?.profile || {})}`,
        `Companies: ${JSON.stringify(payload?.companies || [])}`,
      ].join('\n\n')
    } else {
      return new Response(JSON.stringify({ error: 'Unsupported action' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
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
    const rawText =
      result?.candidates?.[0]?.content?.parts?.[0]?.text || '{}'

    return new Response(rawText, {
      status: response.ok ? 200 : response.status,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error?.message || 'Unexpected error' }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    )
  }
})
