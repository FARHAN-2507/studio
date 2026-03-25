'use server';
/**
 * @fileOverview A Genkit flow for generating optimized Dockerfile and docker-compose.yml based on detected project tech stack.
 *
 * - generateOptimizedDockerConfigs - A function that orchestrates the generation process.
 * - GenerateOptimizedDockerConfigsInput - The input type for the generateOptimizedDockerConfigs function.
 * - GenerateOptimizedDockerConfigsOutput - The return type for the generateOptimizedDockerConfigs function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateOptimizedDockerConfigsInputSchema = z.object({
  techStack: z
    .string()
    .describe('The detected primary technology stack of the project (e.g., Next.js, Express API, Python, Go, Java, Ruby, PHP).'),
  databaseUsed: z
    .string()
    .optional()
    .describe('Optional: The detected database technology used (e.g., PostgreSQL, MongoDB, MySQL).'),
  portHint: z
    .number()
    .optional()
    .describe('Optional: A suggested port number the application listens on.'),
  envFilesDetected: z
    .boolean()
    .optional()
    .describe('Optional: True if environment files (like .env) were detected in the project.'),
  projectStructure: z
    .string()
    .describe(
      'A brief description of the project structure and important files (e.g., "A typical Next.js project with src/pages, public/ folders.").'
    ),
});
export type GenerateOptimizedDockerConfigsInput = z.infer<
  typeof GenerateOptimizedDockerConfigsInputSchema
>;

const GenerateOptimizedDockerConfigsOutputSchema = z.object({
  dockerfileContent: z.string().describe('The generated content for the Dockerfile.'),
  dockerComposeContent: z
    .string()
    .describe('The generated content for the docker-compose.yml file.'),
});
export type GenerateOptimizedDockerConfigsOutput = z.infer<
  typeof GenerateOptimizedDockerConfigsOutputSchema
>;

export async function generateOptimizedDockerConfigs(
  input: GenerateOptimizedDockerConfigsInput
): Promise<GenerateOptimizedDockerConfigsOutput> {
  return generateOptimizedDockerConfigsFlow(input);
}

const generateDockerConfigsPrompt = ai.definePrompt({
  name: 'generateDockerConfigsPrompt',
  input: {schema: GenerateOptimizedDockerConfigsInputSchema},
  output: {schema: GenerateOptimizedDockerConfigsOutputSchema},
  prompt: `You are an expert in Dockerization, specifically skilled at creating optimized Dockerfiles and docker-compose.yml files for various tech stacks.

Your task is to generate an optimized Dockerfile and a corresponding docker-compose.yml file based on the provided project information. Focus on:
- Using multi-stage builds for smaller, more secure images where appropriate.
- Efficient caching for build layers.
- Correctly handling environment variables (suggesting .env file mounting if detected).
- Exposing the correct port.
- Defining appropriate commands for application startup.
- If a database is used, include a service for it in docker-compose.yml.

Project Details:
- Primary Tech Stack: {{{techStack}}}
{{#if databaseUsed}}- Database Used: {{{databaseUsed}}}{{/if}}
{{#if portHint}}- Application Port: {{{portHint}}}{{/if}}
{{#if envFilesDetected}}- Environment files (e.env) detected: Yes{{/if}}
- Project Structure Summary: {{{projectStructure}}}

Consider the best practices for the detected tech stack. For example, for Node.js applications, use a non-root user.

Output only a JSON object matching the output schema.`,
});

const generateOptimizedDockerConfigsFlow = ai.defineFlow(
  {
    name: 'generateOptimizedDockerConfigsFlow',
    inputSchema: GenerateOptimizedDockerConfigsInputSchema,
    outputSchema: GenerateOptimizedDockerConfigsOutputSchema,
  },
  async input => {
    const {output} = await generateDockerConfigsPrompt(input);
    if (!output) {
      throw new Error('Failed to generate Docker configurations.');
    }
    return output;
  }
);
