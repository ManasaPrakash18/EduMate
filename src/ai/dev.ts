'use server';
/**
 * @fileOverview This file imports all the Genkit flows and makes them available to the development server.
 */

import {config} from 'dotenv';
config();

import '@/ai/flows/generate-weekly-routine.ts';
import '@/ai/flows/generate-motivational-nudge.ts';
import '@/ai/flows/suggest-skills-for-career-goal.ts';
import '@/ai/flows/ai-study-assistant.ts';
