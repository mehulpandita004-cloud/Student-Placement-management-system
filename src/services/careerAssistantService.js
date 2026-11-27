/**
 * Local, rule-based Career Assistant engine for PlaceMate AI (Demo Mode).
 * Runs entirely in the browser with zero external API calls, keys, or auth checks.
 */

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function includesAny(text, keywords) {
  return keywords.some((kw) => text.includes(kw))
}

function buildContextPrefix(userContext) {
  if (!userContext) return ''
  const parts = []
  if (userContext.branch) parts.push(`${userContext.branch} branch`)
  if (userContext.cgpa !== undefined && userContext.cgpa !== null) {
    parts.push(`${Number(userContext.cgpa).toFixed(2)} CGPA`)
  }
  if (Number(userContext.backlogs) > 0) {
    parts.push(`${userContext.backlogs} active backlog`)
  }
  return parts.length > 0 ? `For your profile (${parts.join(' · ')}), ` : ''
}

export async function generateLocalCareerResponse({
  mode = 'career_guidance',
  message,
  userContext = null,
}) {
  await wait(260)

  const q = String(message || '').trim().toLowerCase()
  const branch = userContext?.branch || 'Engineering'
  const cgpaNum = Number(userContext?.cgpa ?? 8.0)
  const skills = Array.isArray(userContext?.skills) ? userContext.skills : []
  const prefix = buildContextPrefix(userContext)

  // 1. Salary packages & CTC comparisons
  if (
    includesAny(q, [
      'salary',
      'package',
      'ctc',
      'lpa',
      'pay',
      'compensation',
      'tier',
    ])
  ) {
    return {
      reply: `${prefix}campus placement salary packages in the demonstration cohort span three primary recruiter tiers based on role complexity and interview depth:`,
      keyPoints: [
        'Product Engineering Tier (28–42 LPA demo): Microsoft (42.0 LPA), Google (38.5 LPA), Adobe (36.5 LPA), Amazon (32.0 LPA) — emphasizes DSA, OS/DBMS, and system design.',
        'Cloud & Specialist Systems Tier (11–16.5 LPA demo): IBM (14.5 LPA), Deloitte Consulting (11.4 LPA) — tests SQL, cloud fundamentals, OOP, and analytical communication.',
        'Digital & Core Graduate Tier (6.5–10 LPA demo): Infosys DSE (9.5 LPA), TCS Digital/Prime (9.0 LPA), Accenture — focuses on aptitude, clean coding, and DBMS basics.',
      ],
      followUpQuestions: [
        'How should I prepare for 30+ LPA product interviews?',
        'Which companies match my current CGPA and skills?',
        'Compare SDE-I, Cloud Support, and Technology Analyst career paths.',
      ],
    }
  }

  // 2. DSA & algorithmic coding preparation
  if (
    includesAny(q, [
      'dsa',
      'data structure',
      'algorithm',
      'coding',
      'leetcode',
      'tree',
      'graph',
      'dynamic programming',
      'dp',
    ])
  ) {
    return {
      reply:
        'A focused 8-week DSA practice plan works far better than random problem solving. Prioritize core patterns that appear repeatedly in Round 1 online tests and technical panels:',
      keyPoints: [
        'Weeks 1–2 (Foundations): Arrays, Hashing, Two Pointers, Sliding Window, and Binary Search (30–35 medium problems).',
        'Weeks 3–4 (Linear & Tree Structures): Stacks, Queues, Linked Lists, Binary Trees, and BST traversals (BFS/DFS).',
        'Weeks 5–6 (Graphs & DP): Graph BFS/DFS, Dijkstra, Topological Sort, plus 1D/2D Dynamic Programming and Greedy patterns.',
        'Weeks 7–8 (Speed & Fundamentals): 2 timed 60-minute mock contests per week alongside SQL joins, DBMS indexing, and OS concurrency.',
      ],
      followUpQuestions: [
        'What projects should I highlight for SDE interviews?',
        'How do I answer behavioral STAR questions for HR rounds?',
        'What is a good final-year placement preparation timeline?',
      ],
    }
  }

  // 3. Resume tips, projects & ATS readiness
  if (
    includesAny(q, [
      'resume',
      'cv',
      'ats',
      'project',
      'projects',
      'portfolio',
      'bullet',
    ])
  ) {
    return {
      reply:
        'Keep your campus resume to one clean page structured around measurable impact, verified skills, and 2–3 strong technical projects. You can also test your exact text using the Resume Analyzer tab above.',
      keyPoints: [
        'Use the Action + Tech + Impact formula: e.g., "Built a React & SQL placement tracker reducing eligibility filtering time by 60%."',
        'List only skills you can defend in live coding or whiteboard questions (languages, frameworks, databases, and Git/Docker).',
        'Include live demo links or GitHub repositories with clear README architecture notes for every major project.',
        'Tailor your top summary and bullet keywords to the target job description (SDE vs Data/Consulting Analyst).',
      ],
      followUpQuestions: [
        'What skills are most valuable for Full-Stack roles?',
        'Give me top DSA and system design topics for software interviews.',
        'How do I explain my projects in technical interviews?',
      ],
    }
  }

  // 4. HR / STAR behavioral interview & mock interview rubrics
  if (
    includesAny(q, [
      'star',
      'hr',
      'behavioral',
      'rubric',
      'criteria',
      'mock',
      'panel',
      'soft skill',
    ])
  ) {
    if (mode === 'admin_insights' || includesAny(q, ['rubric', 'criteria', 'panel'])) {
      return {
        reply:
          'Effective campus mock interview rubrics evaluate candidates consistently across problem solving, core fundamentals, and communication clarity:',
        keyPoints: [
          'Technical Scoring (60%): Problem decomposition (20%), optimal code & edge-case handling (25%), and CS fundamentals/SQL/projects (15%).',
          'Communication & Ownership (40%): Explaining trade-offs clearly, handling hints constructively, and structured STAR examples.',
          'Post-Mock Feedback: Give every student 2 concrete action items (e.g., "Revise SQL window functions" or "Quantify project latency").',
        ],
        followUpQuestions: [
          'How can our placement cell improve core-branch student readiness?',
          'Draft a pre-placement talk checklist for visiting campus recruiters.',
        ],
      }
    }

    return {
      reply:
        'HR and hiring manager rounds verify ownership, teamwork, and clarity under pressure. Prepare 4 reusable stories using the STAR method (Situation, Task, Action, Result):',
      keyPoints: [
        'Story 1 (Ownership): A difficult technical bug or tight project deadline you resolved and what metrics improved.',
        'Story 2 (Collaboration): Resolving a disagreement over architecture, UI design, or workload in a team project.',
        'Story 3 (Learning Agility): Picking up an unfamiliar tool or framework quickly for a hackathon, internship, or capstone.',
        'Common Questions: Prepare crisp 60-second answers for "Tell me about yourself", "Why this company?", and "Strengths & growth areas".',
      ],
      followUpQuestions: [
        'Give me sample HR behavioral questions to practice.',
        'How should I structure my final-year placement preparation timeline?',
        'What projects should I highlight for SDE interviews?',
      ],
    }
  }

  // 5. TPO / Placement Cell strategy queries
  if (
    mode === 'admin_insights' ||
    includesAny(q, [
      'placement cell',
      'tpo',
      'bootcamp',
      'pre-placement',
      'recruiter',
      'core-branch',
      'below 7.5',
      'shortlisting criteria',
      'multidisciplinary',
      'invite recruiters',
    ])
  ) {
    return {
      reply:
        'A data-driven Placement Cell strategy pairs transparent eligibility filtering with targeted pre-drive readiness sprints across branches:',
      keyPoints: [
        'Pre-Placement Checklist: Confirm role JD, CTC breakup, CGPA/backlog cutoffs, eligible branches, test platform requirements, and panel schedule 7 days prior.',
        'Core-Branch Readiness: Run 4-week bridge tracks in Python/Java basics, SQL querying, aptitude speed, and project walkthroughs for ECE/EEE/MECH/CIVIL cohorts.',
        'Fair Shortlisting: Avoid overly narrow CGPA filters when coding/aptitude test scores are available; use 6.5–7.0 CGPA floors where recruiters permit.',
        'Recruiter Expansion: Target emerging Cloud/DevOps, Data Analytics, Embedded Systems, and Tech Consulting roles alongside traditional SDE hiring.',
      ],
      followUpQuestions: [
        'Design a 4-week campus placement readiness bootcamp outline.',
        'How can we optimize shortlisting criteria without excluding strong talent?',
        'What mock interview rubrics work best for campus technical panels?',
      ],
    }
  }

  // 6. Interview preparation (general / technical rounds)
  if (
    mode === 'interview_prep' ||
    includesAny(q, ['interview', 'round', 'technical', 'system design'])
  ) {
    return {
      reply:
        'Campus technical interviews typically combine live coding, project deep-dives, and CS core questions across 2–3 rounds:',
      keyPoints: [
        'Round 1 (Online Assessment): Practice 2–3 coding questions (Arrays/Strings/Trees/Graphs) + CS MCQs under a 60–90 minute timer.',
        'Technical Panel 1 & 2: Think aloud before coding, discuss brute-force vs optimal time/space complexity, and dry-run edge cases.',
        'System Design & CS Core: Review REST APIs, database indexing/normalization, OOP design, OS threads/deadlocks, and HTTP/networking.',
        'Project Walkthrough: Be ready to explain database schemas, API routes, and why you chose your stack.',
      ],
      followUpQuestions: [
        'How do I answer behavioral STAR questions for HR rounds?',
        'Give me a focused 8-week DSA practice roadmap.',
        'What are typical campus salary packages by tier?',
      ],
    }
  }

  // 7. Skill gap analysis
  if (
    mode === 'skill_gap' ||
    includesAny(q, ['gap', 'skill', 'sql', 'cloud', 'full-stack', 'upskill'])
  ) {
    const targetSkills = ['DSA', 'SQL', 'React', 'Node.js', 'Git', 'Docker', 'AWS']
    const missing = targetSkills.filter(
      (s) => !skills.some((userSkill) => userSkill.toLowerCase().includes(s.toLowerCase()))
    )

    return {
      reply: `${prefix}${skills.length > 0 ? `with your listed skills (${skills.join(', ')}), ` : ''}closing core engineering and deployment gaps will unlock both product and consulting campus drives:`,
      keyPoints: [
        `High-Impact Next Skills: ${(missing.length > 0 ? missing.slice(0, 4) : ['System Design', 'Unit Testing', 'CI/CD']).join(', ')}.`,
        'SQL & Data Fluency: Practice GROUP BY, JOINs, subqueries, and window functions — heavily tested across Deloitte, Infosys, IBM, and SDE tests.',
        'Cloud & Tooling: Learn Git workflows, REST API testing, Linux basics, and containerizing one project with Docker.',
        'Bridge for Core Branches: Pair Python + SQL + 1 analytics/automation capstone to qualify for multi-branch tech and consulting drives.',
      ],
      followUpQuestions: [
        'Which tech and consulting job roles fit my current branch and skills?',
        'How can I improve my resume for software engineering roles?',
        'Give me a 4-week campus placement readiness roadmap.',
      ],
    }
  }

  // 8. Job recommendations, company matching, product vs service & placements
  if (
    mode === 'job_recommendations' ||
    includesAny(q, [
      'role',
      'job',
      'fit',
      'compare',
      'product',
      'service',
      'company',
      'companies',
      'deloitte',
      'infosys',
      'microsoft',
      'google',
      'amazon',
      'tcs',
      'ibm',
      'eligibility',
      'cgpa',
      'backlog',
    ])
  ) {
    const cgpaAdvice =
      cgpaNum >= 7.5
        ? 'Your CGPA meets typical Tier-1 product cutoffs (7.5+ CGPA).'
        : 'Prioritize drives with 6.0–7.0 CGPA eligibility such as Deloitte, Infosys, TCS, and IBM while building strong project proof.'

    return {
      reply: `${prefix}${cgpaAdvice} Here is how key campus roles compare so you can target the right tracks:`,
      keyPoints: [
        'Software Development Engineer (SDE-I): Ideal for CSE/IT/ECE with strong DSA, OOP, and backend/full-stack projects (Microsoft, Google, Amazon).',
        'Associate Systems & Cloud Engineer: Suits CSE/IT/ECE profiles strong in Linux, Java/Python, SQL, and networking (IBM).',
        'Technology Consulting & Digital Specialist: Open across most branches; rewards SQL, Python/Java, aptitude, and clear communication (Deloitte, Infosys, TCS).',
        'Selection Tip: Apply to both 1–2 dream product drives and 2–3 high-probability service/consulting drives to stay resilient.',
      ],
      followUpQuestions: [
        'What are typical campus salary packages by tier?',
        'Should I target product-based or service-based roles first?',
        'Analyze skill gaps for a Full-Stack Engineer role.',
      ],
    }
  }

  // 9. Career roadmap & placement preparation timeline (default / career_guidance)
  return {
    reply: `${prefix}here is a structured campus placement roadmap balancing coding, projects, resume polish, and interview readiness for ${branch}:`,
    keyPoints: [
      'Phase 1 — Foundations (Weeks 1–2): Polish a 1-page resume, verify CGPA/skills in the Student Portal, and revise core OOP + DBMS/SQL.',
      'Phase 2 — Problem Solving (Weeks 3–5): Solve 2–3 medium DSA problems daily (Arrays, Strings, Trees, Graphs, DP) plus timed aptitude drills.',
      'Phase 3 — Projects & Mocks (Weeks 6–7): Prepare deep-dive explanations for 2 deployed projects and practice 4 HR STAR stories.',
      'Phase 4 — Active Drives (Ongoing): Check upcoming drive cutoffs in the Student Portal, bookmark target companies, and review past interview rounds.',
    ],
    followUpQuestions: [
      'What are typical campus salary packages by tier?',
      'Give me top DSA and system design topics for software interviews.',
      'How do I make my resume ATS-ready for campus drives?',
    ],
  }
}
