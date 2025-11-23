'use server';
/**
 * @fileOverview An AI agent that suggests relevant skills and learning roadmaps based on a career goal.
 *
 * - suggestSkillsForCareerGoal - A function that suggests skills and roadmaps.
 * - SuggestSkillsForCareerGoalInput - The input type for the suggestSkillsForCareerGoal function.
 * - SuggestSkillsForCareerGoalOutput - The return type for the suggestSkillsForCareerGoal function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestSkillsForCareerGoalInputSchema = z.object({
  userCareerGoal: z.string().describe('The user specified career goal.'),
  currentSkills: z.array(z.string()).optional().describe('The current skills of the user, optional.'),
});
export type SuggestSkillsForCareerGoalInput = z.infer<typeof SuggestSkillsForCareerGoalInputSchema>;

const CourseSchema = z.object({
  title: z.string().describe('The title of the course.'),
  platform: z.string().describe('The platform hosting the course (e.g., Coursera, Udemy).'),
  url: z.string().url().describe('The URL of the course.'),
});

const RoadmapStepSchema = z.object({
    step: z.number().describe('The step number in the roadmap.'),
    title: z.string().describe('The title of the roadmap step.'),
    description: z.string().describe('A short description of what to learn in this step.'),
});

const SkillSuggestionSchema = z.object({
  skill: z.string().describe('The name of the suggested skill.'),
  roadmap: z.array(RoadmapStepSchema).describe('A step-by-step learning roadmap for the skill.'),
  courses: z.array(CourseSchema).describe('Suggested online courses for learning the skill.'),
});

const SuggestSkillsForCareerGoalOutputSchema = z.array(SkillSuggestionSchema);
export type SuggestSkillsForCareerGoalOutput = z.infer<typeof SuggestSkillsForCareerGoalOutputSchema>;

export async function suggestSkillsForCareerGoal(input: SuggestSkillsForCareerGoalInput): Promise<SuggestSkillsForCareerGoalOutput> {
  return suggestSkillsForCareerGoalFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestSkillsForCareerGoalPrompt',
  input: {schema: SuggestSkillsForCareerGoalInputSchema},
  output: {schema: SuggestSkillsForCareerGoalOutputSchema},
  prompt: `You are a career advisor that is advising students on the skills that they need to learn to achieve their career goals.

  The user's career goal is: {{{userCareerGoal}}}
  {{#if currentSkills}}
  The user's current skills are:
  {{#each currentSkills}}
  - {{{this}}}
  {{/each}}
  {{/if}}

  Suggest a list of skills that the user needs to learn to achieve their career goal. For each skill, provide a step-by-step learning roadmap and suggest online courses (with title, platform, and URL).
  The roadmap for each skill should contain a 'step' number, a 'title', and a 'description'. Ensure the steps are actionable and in a logical order, starting from step 1.

  Return a JSON array of skill suggestions.
  Example:
  [
    {
      "skill": "Data Analysis",
      "roadmap": [
        {
          "step": 1,
          "title": "Learn Basic Statistics",
          "description": "Understand core statistical concepts like mean, median, mode, and standard deviation."
        },
        {
          "step": 2,
          "title": "Master a Spreadsheet Tool",
          "description": "Get proficient with Excel or Google Sheets for data manipulation and visualization."
        }
      ],
      "courses": [
        {
          "title": "Data Analysis with Python",
          "platform": "Coursera",
          "url": "https://www.coursera.org/...",
        }
      ]
    }
  ]
  `,
});

const suggestSkillsForCareerGoalFlow = ai.defineFlow(
  {
    name: 'suggestSkillsForCareerGoalFlow',
    inputSchema: SuggestSkillsForCareerGoalInputSchema,
    outputSchema: SuggestSkillsForCareerGoalOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
