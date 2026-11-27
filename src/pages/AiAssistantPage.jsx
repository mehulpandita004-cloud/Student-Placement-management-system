import AiCareerAssistant from '../components/ai/AiCareerAssistant'

export default function AiAssistantPage() {
  return (
    <div className="animate-fade-slide-up">
      <AiCareerAssistant
        role="admin"
        title="Placement Cell AI Assistant"
        subtitle="Use Gemini AI for cohort readiness strategy, resume review, interview prep rubrics, and skill-gap insights."
      />
    </div>
  )
}
