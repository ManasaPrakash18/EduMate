'use server';

/**
 * @fileOverview This file defines the Genkit flow for generating a personalized weekly schedule for students.
 *
 * The flow takes into account the student's study preferences, college commitments, skill development goals, and personal time.
 *
 * @interface GenerateRoutineInput - The input type for the generateRoutine function.
 * @interface GenerateRoutineOutput - The output type for the generateRoutine function.
 * @function generateRoutine - The main function that triggers the routine generation flow.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateRoutineInputSchema = z.object({
  userProfile: z
    .object({
      course: z.string().describe('The course the student is taking.'),
      year: z.string().describe('The year of study of the student.'),
      semester: z.string().describe('The current semester.'),
      major: z.string().describe('The student major or domain of study.'),
      careerGoal: z.string().describe('The career goal of the student.'),
      collegeStart: z
        .string()
        .describe('The time the student starts college (e.g., 9:00 AM).'),
      collegeEnd: z
        .string()
        .describe('The time the student ends college (e.g., 5:00 PM).'),
      focusWindows: z
        .array(z.string())
        .describe(
          'Array of productive study times (focusWindows) for the student (e.g., ["10:00 AM - 12:00 PM", "2:00 PM - 4:00 PM"]).'
        ),
    })
    .describe('The user profile containing academic and personal details.'),
  preferences: z
    .string()
    .describe(
      'Any specific preferences or constraints for the schedule (e.g., "prefer studying in the morning", "avoid scheduling activities on weekends").'
    ),
  tasks: z.array(z.object({
      title: z.string(),
      dueDate: z.string(),
  })).optional().describe('An optional list of tasks to integrate into the schedule.'),
  skillsToDevelop: z.array(z.string()).optional().describe('An optional list of skills the student is currently working on.'),
});

export type GenerateRoutineInput = z.infer<typeof GenerateRoutineInputSchema>;

const ScheduleEventSchema = z.object({
  day: z.string().describe("The day of the week (e.g., 'Monday')."),
  timeSlot: z.string().describe("The time slot for the event (e.g., '09:00 AM - 11:00 AM')."),
  task: z.string().describe('The task or activity planned for the time slot.'),
  type: z
    .enum(['Study', 'College', 'Skill', 'Break', 'Personal', 'Task'])
    .describe('The type of event.'),
});


const GenerateRoutineOutputSchema = z.object({
  schedule: z.array(ScheduleEventSchema).describe('The generated weekly schedule, with each event as a separate entry including day, time slot, task, and type.'),
  reasoning: z.object({
    overallStrategy: z.string().describe('The overall strategy for the week.'),
    focusWindows: z.string().describe('How the focus windows are utilized.'),
    eveningsAndWeekends: z.string().describe('How evenings and weekends are structured.'),
    balance: z.string().describe('How the schedule maintains a balance.'),
  }).describe('A structured reasoning behind the generated schedule.'),
});

export type GenerateRoutineOutput = z.infer<typeof GenerateRoutineOutputSchema>;

export async function generateRoutine(input: GenerateRoutineInput): Promise<GenerateRoutineOutput> {
  return generateRoutineFlow(input);
}

const generateRoutinePrompt = ai.definePrompt({
  name: 'generateRoutinePrompt',
  input: {schema: GenerateRoutineInputSchema},
  output: {schema: GenerateRoutineOutputSchema},
  prompt: `You are an AI assistant that creates personalized weekly schedules for students, acting as a smart academic planner.

  Your goal is to generate a well-balanced 7-day schedule (Monday - Sunday) that incorporates the student's college hours, study needs, skill development, personal time, and specific tasks.

  **Instructions:**
  1.  **College Time**: Block out the student's college hours from {{{userProfile.collegeStart}}} to {{{userProfile.collegeEnd}}} on weekdays. Fill this time with 'College Activities (Lectures, Labs)'.
  2.  **Task Integration**: Prioritize and schedule the user's specific tasks. Place them logically based on their due dates. Use the 'Task' type for these.
  3.  **Skill Development**: If no tasks are provided or if there are gaps, schedule time for skill development. Use the 'Skill' type and focus on the skills provided in \`skillsToDevelop\`. If none are provided, add sessions related to the student's major: {{{userProfile.major}}}.
  4.  **Study Sessions**: Add 'Study' sessions for the student's main subjects related to their course, '{{{userProfile.course}}}'.
  5.  **Focus Windows**: Make optimal use of the student's focus windows ({{{userProfile.focusWindows}}}) for the most demanding activities like complex problem-solving, project work, or deep study.
  6.  **Breaks & Personal Time**: Incorporate short 'Break' periods and reserve time for 'Personal' activities, especially in the evenings as per their preferences.
  7.  **Reasoning**: Provide a structured reasoning for the schedule, explaining your strategy.

  **Student Profile:**
  - **Course**: {{{userProfile.course}}}, Year {{{userProfile.year}}}, Semester {{{userProfile.semester}}}
  - **Major**: {{{userProfile.major}}}
  - **Career Goal**: {{{userProfile.careerGoal}}}
  - **Preferences**: {{{preferences}}}

  {{#if tasks}}
  **To-Do List:**
  {{#each tasks}}
  - {{{this.title}}} (Due: {{{this.dueDate}}})
  {{/each}}
  {{/if}}

  {{#if skillsToDevelop}}
  **Skills to Develop:**
  {{#each skillsToDevelop}}
  - {{{this}}}
  {{/each}}
  {{else}}
  (No specific skills listed. Focus on the student's major: {{{userProfile.major}}})
  {{/if}}

  Produce the output as a JSON object containing the 'schedule' array and the structured 'reasoning' object.`,
});


const generateRoutineFlow = ai.defineFlow(
  {
    name: 'generateRoutineFlow',
    inputSchema: GenerateRoutineInputSchema,
    outputSchema: GenerateRoutineOutputSchema,
  },
  async input => {
    const {output} = await generateRoutinePrompt(input);
    return output!;
  }
);
