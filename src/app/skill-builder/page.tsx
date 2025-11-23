import type { Metadata } from 'next';
import SkillSuggester from '@/components/skill-builder/skill-suggester';
import SavedRoadmaps from '@/components/skill-builder/saved-roadmaps';

export const metadata: Metadata = {
  title: 'AI Skill Builder | EduMateAI',
};

export default function SkillBuilderPage() {
  return (
    <div className="space-y-12">
      <SkillSuggester />
      <SavedRoadmaps />
    </div>
  );
}
