import AiCareerAssistant from '../components/ai/AiCareerAssistant'

export default function AiAssistantPage() {
  return (
    <div className="animate-fade-slide-up">
      <AiCareerAssistant
        role="admin"
        title="Placement Cell AI Assistant"
        subtitle="Explore cohort readiness strategy, resume review, interview prep rubrics, and skill-gap insights in offline demonstration mode."
      />
    </div>
  )
}
