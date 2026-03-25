
'use server';
/**
 * @fileOverview A Genkit flow for analyzing a project's tech stack and dependencies.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeProjectTechStackInputSchema = z.object({
  projectName: z.string().describe('The name of the project.'),
  packageJsonContent: z.string().optional().describe('Content of package.json for Node.js/JavaScript projects.'),
  requirementsTxtContent: z.string().optional().describe('Content of requirements.txt for Python projects.'),
  envFileContent: z.string().optional().describe('Content of .env file or similar for environment variables and port hints.'),
});
export type AnalyzeProjectTechStackInput = z.infer<typeof AnalyzeProjectTechStackInputSchema>;

const AnalyzeProjectTechStackOutputSchema = z.object({
  language: z.string().describe('Detected primary programming language.'),
  framework: z.string().describe('Detected framework.'),
  database: z.string().describe('Detected database usage.'),
  portHints: z.array(z.number().int()).describe('An array of likely port numbers.'),
  summary: z.string().describe('A natural language summary of findings.'),
});
export type AnalyzeProjectTechStackOutput = z.infer<typeof AnalyzeProjectTechStackOutputSchema>;

const analyzeProjectTechStackPrompt = ai.definePrompt({
  name: 'analyzeProjectTechStackPrompt',
  input: {schema: AnalyzeProjectTechStackInputSchema},
  output: {schema: AnalyzeProjectTechStackOutputSchema},
  prompt: `You are an expert software architect. Analyze the project details provided.

Project Name: {{{projectName}}}

{{#if packageJsonContent}}
package.json:
{{{packageJsonContent}}}
{{/if}}

{{#if requirementsTxtContent}}
requirements.txt:
{{{requirementsTxtContent}}}
{{/if}}

{{#if envFileContent}}
Environment:
{{{envFileContent}}}
{{/if}}

Identify:
- Language
- Framework
- Database
- Port Hints
- Summary`,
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

export async function analyzeProjectTechStack(input: AnalyzeProjectTechStackInput): Promise<AnalyzeProjectTechStackOutput> {
  return withRetry(async () => {
    const {output} = await analyzeProjectTechStackPrompt(input);
    if (!output) throw new Error('Analysis failed: No output generated.');
    return output;
  });
}
