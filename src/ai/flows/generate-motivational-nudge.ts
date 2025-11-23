'use server';

/**
 * @fileOverview A motivational nudge generator AI agent.
 *
 * - generateMotivationalNudge - A function that generates a motivational nudge.
 * - GenerateMotivationalNudgeInput - The input type for the generateMotivationalNudge function.
 * - GenerateMotivationalNudgeOutput - The return type for the generateMotivationalNudge function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateMotivationalNudgeInputSchema = z.object({
  userProfile: z.object({
    name: z.string().describe("The user's name."),
    careerGoal: z.string().describe("The user's career goal."),
  }).describe('The user profile.'),
  upcomingTasks: z.array(z.object({
    title: z.string().describe('The task title.'),
    dueDate: z.string().describe('The task due date.'),
  })).describe('The user\'s upcoming tasks.'),
});
export type GenerateMotivationalNudgeInput = z.infer<typeof GenerateMotivationalNudgeInputSchema>;

const GenerateMotivationalNudgeOutputSchema = z.object({
  nudge: z.string().describe('A short, personalized, and funny motivational message.'),
});
export type GenerateMotivationalNudgeOutput = z.infer<typeof GenerateMotivationalNudgeOutputSchema>;

export async function generateMotivationalNudge(input: GenerateMotivationalNudgeInput): Promise<GenerateMotivationalNudgeOutput> {
  return generateMotivationalNudgeFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateMotivationalNudgePrompt',
  input: {schema: GenerateMotivationalNudgeInputSchema},
  output: {schema: GenerateMotivationalNudgeOutputSchema},
  prompt: `You are a witty, funny, and motivational AI sidekick for students. Your goal is to give short, crisp, and hilarious nudges that are highly context-aware.

Your task is to generate a personalized motivational nudge (1-2 sentences) for {{{userProfile.name}}}.

The student's career goal is to become a {{{userProfile.careerGoal}}}.

They have the following tasks on their plate:
{{#each upcomingTasks}}
- {{{title}}}
{{/each}}

Connect their current tasks to their future goals in a funny, clever way. Don't be cheesy. Be the cool, funny friend who knows how to give a good pep talk. Your tone should be humorous and lighthearted.

For example: "Hey {{{userProfile.name}}}, tackling '{{{upcomingTasks.0.title}}}' today? Every line of code is one step closer to becoming a legendary {{{userProfile.careerGoal}}}. Just don't let those bugs byte... too hard."

Another example: "Alright, {{{userProfile.name}}}! Time to crush '{{{upcomingTasks.1.title}}}'. Think of it as a boss level on your way to becoming the ultimate {{{userProfile.careerGoal}}}. No cheat codes needed!"

Now, generate a new, funny nudge.`,
});

const generateMotivationalNudgeFlow = ai.defineFlow(
  {
    name: 'generateMotivationalNudgeFlow',
    inputSchema: GenerateMotivationalNudgeInputSchema,
    outputSchema: GenerateMotivationalNudgeOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
