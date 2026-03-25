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
  prompt: `You are an expert software architect. Analyze the project details.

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

export async function analyzeProjectTechStack(input: AnalyzeProjectTechStackInput): Promise<AnalyzeProjectTechStackOutput> {
  const {output} = await analyzeProjectTechStackPrompt(input);
  if (!output) throw new Error('Analysis failed.');
  return output;
}
