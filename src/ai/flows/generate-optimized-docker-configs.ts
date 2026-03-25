
'use server';
/**
 * @fileOverview A Genkit flow for generating optimized Docker configurations.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateOptimizedDockerConfigsInputSchema = z.object({
  techStack: z.string().describe('The tech stack of the project.'),
  databaseUsed: z.string().optional().describe('The database technology used.'),
  portHint: z.number().optional().describe('Suggested port number.'),
  projectStructure: z.string().describe('Brief description of the project structure.'),
});
export type GenerateOptimizedDockerConfigsInput = z.infer<typeof GenerateOptimizedDockerConfigsInputSchema>;

const GenerateOptimizedDockerConfigsOutputSchema = z.object({
  dockerfileContent: z.string().describe('Generated Dockerfile content.'),
  dockerComposeContent: z.string().describe('Generated docker-compose.yml content.'),
});
export type GenerateOptimizedDockerConfigsOutput = z.infer<typeof GenerateOptimizedDockerConfigsOutputSchema>;

const generateDockerConfigsPrompt = ai.definePrompt({
  name: 'generateDockerConfigsPrompt',
  input: {schema: GenerateOptimizedDockerConfigsInputSchema},
  output: {schema: GenerateOptimizedDockerConfigsOutputSchema},
  prompt: `You are an expert in Docker and infrastructure engineering. Generate optimized configurations for the following project.

Tech Stack: {{{techStack}}}
{{#if databaseUsed}}Database: {{{databaseUsed}}}{{/if}}
{{#if portHint}}Port: {{{portHint}}}{{/if}}
Structure: {{{projectStructure}}}

Output only a JSON object with dockerfileContent and dockerComposeContent. Ensure the Dockerfile uses multi-stage builds for production optimization.`,
});

async function withRetry<T>(fn: () => Promise<T>, retries = 3, delay = 2000): Promise<T> {
  try {
    return await fn();
  } catch (error: any) {
    const errorMsg = error.message || '';
    const isRetryable = errorMsg.includes('503') || 
                        errorMsg.includes('UNAVAILABLE') || 
                        errorMsg.includes('429') || 
                        errorMsg.includes('RESOURCE_EXHAUSTED') ||
                        error.status === 503 ||
                        error.status === 429;
    
    if (retries > 0 && isRetryable) {
      console.warn(`AI service busy or quota hit, retrying in ${delay}ms... (${retries} attempts left)`);
      await new Promise(resolve => setTimeout(resolve, delay));
      return withRetry(fn, retries - 1, delay * 2);
    }
    throw error;
  }
}

export async function generateOptimizedDockerConfigs(input: GenerateOptimizedDockerConfigsInput): Promise<GenerateOptimizedDockerConfigsOutput> {
  return withRetry(async () => {
    const {output} = await generateDockerConfigsPrompt(input);
    if (!output) throw new Error('Generation failed: No output generated.');
    return output;
  });
}
