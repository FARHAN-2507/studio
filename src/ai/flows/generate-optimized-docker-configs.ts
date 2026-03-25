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
  prompt: `You are an expert in Docker. Generate optimized configurations.

Tech Stack: {{{techStack}}}
{{#if databaseUsed}}Database: {{{databaseUsed}}}{{/if}}
{{#if portHint}}Port: {{{portHint}}}{{/if}}
Structure: {{{projectStructure}}}

Output only a JSON object with dockerfileContent and dockerComposeContent.`,
});

export async function generateOptimizedDockerConfigs(input: GenerateOptimizedDockerConfigsInput): Promise<GenerateOptimizedDockerConfigsOutput> {
  const {output} = await generateDockerConfigsPrompt(input);
  if (!output) throw new Error('Generation failed.');
  return output;
}
