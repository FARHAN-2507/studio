'use server';
/**
 * @fileOverview A Genkit flow for analyzing a project's tech stack and dependencies.
 *
 * - analyzeProjectTechStack - A function that handles the project analysis process.
 * - AnalyzeProjectTechStackInput - The input type for the analyzeProjectTechStack function.
 * - AnalyzeProjectTechStackOutput - The return type for the analyzeProjectTechStack function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeProjectTechStackInputSchema = z.object({
  projectName: z.string().describe('The name of the project.'),
  packageJsonContent: z.string().optional().describe('Content of package.json for Node.js/JavaScript projects.'),
  requirementsTxtContent: z.string().optional().describe('Content of requirements.txt for Python projects.'),
  pyprojectTomlContent: z.string().optional().describe('Content of pyproject.toml for Python projects.'),
  goModContent: z.string().optional().describe('Content of go.mod for Go projects.'),
  pomXmlContent: z.string().optional().describe('Content of pom.xml for Java/Maven projects.'),
  buildGradleContent: z.string().optional().describe('Content of build.gradle for Java/Gradle projects.'),
  gemfileContent: z.string().optional().describe('Content of Gemfile for Ruby projects.'),
  composerJsonContent: z.string().optional().describe('Content of composer.json for PHP projects.'),
  envFileContent: z.string().optional().describe('Content of .env file or similar for environment variables and port hints.'),
});
export type AnalyzeProjectTechStackInput = z.infer<typeof AnalyzeProjectTechStackInputSchema>;

const AnalyzeProjectTechStackOutputSchema = z.object({
  language: z.string().describe('Detected primary programming language (e.g., "Node.js", "Python", "Java", "Go", "PHP", "Ruby"). If not found, default to "Unknown").'),
  framework: z.string().describe('Detected framework (e.g., "Next.js", "Express", "React", "Flask", "Django", "Spring", "Rails", "Laravel"). If not found, default to "None detected").'),
  database: z.string().describe('Detected database usage (e.g., "PostgreSQL", "MongoDB", "MySQL", "SQLite", "None detected").'),
  portHints: z.array(z.number().int()).describe('An array of likely port numbers the application might run on, extracted from configuration or common practices.'),
  summary: z.string().describe('A natural language summary of the detected tech stack and key dependencies.'),
});
export type AnalyzeProjectTechStackOutput = z.infer<typeof AnalyzeProjectTechStackOutputSchema>;

export async function analyzeProjectTechStack(input: AnalyzeProjectTechStackInput): Promise<AnalyzeProjectTechStackOutput> {
  return analyzeProjectTechStackFlow(input);
}

const analyzeProjectTechStackPrompt = ai.definePrompt({
  name: 'analyzeProjectTechStackPrompt',
  input: {schema: AnalyzeProjectTechStackInputSchema},
  output: {schema: AnalyzeProjectTechStackOutputSchema},
  prompt: `You are an expert software architect and infrastructure engineer. Your task is to analyze the provided project configuration files and accurately identify its tech stack, including the primary programming language, framework, database usage, and potential port numbers. Provide a concise summary.

Project Name: {{{projectName}}}

{{#if packageJsonContent}}
package.json content:
\`\`\`json
{{{packageJsonContent}}}
\`\`\`
{{/if}}

{{#if requirementsTxtContent}}
requirements.txt content:
\`\`\`
{{{requirementsTxtContent}}}
\`\`\`
{{/if}}

{{#if pyprojectTomlContent}}
pyproject.toml content:
\`\`\`toml
{{{pyprojectTomlContent}}}
\`\`\`
{{/if}}

{{#if goModContent}}
go.mod content:
\`\`\`go
{{{goModContent}}}
\`\`\`
{{/if}}

{{#if pomXmlContent}}
pom.xml content:
\`\`\`xml
{{{pomXmlContent}}}
\`\`\`
{{/if}}

{{#if buildGradleContent}}
build.gradle content:
\`\`\`gradle
{{{buildGradleContent}}}
\`\`\`
{{/if}}

{{#if gemfileContent}}
Gemfile content:
\`\`\`ruby
{{{gemfileContent}}}
\`\`\`
{{/if}}

{{#if composerJsonContent}}
composer.json content:
\`\`\`json
{{{composerJsonContent}}}
\`\`\`
{{/if}}

{{#if envFileContent}}
Environment file content:
\`\`\`
{{{envFileContent}}}
\`\`\`
{{/if}}

Carefully analyze the provided content and determine the:
- Primary programming language (e.g., Node.js, Python, Java, Go, PHP, Ruby). Default to "Unknown" if not clearly identifiable.
- Main framework used (e.g., Next.js, Express, React, Flask, Django, Spring, Rails, Laravel). Default to "None detected" if not applicable or found.
- Any detected database usage (e.g., PostgreSQL, MongoDB, MySQL, SQLite, None detected). Look for database drivers or connection strings.
- An array of common or configured port numbers the application might use. Look for 'port', 'PORT' variables, or common framework defaults.
- A natural language summary of your findings.

Output your response as a JSON object matching the \`AnalyzeProjectTechStackOutput\` schema, with all fields populated. Ensure the summary is comprehensive yet succinct.
`,
});

const analyzeProjectTechStackFlow = ai.defineFlow(
  {
    name: 'analyzeProjectTechStackFlow',
    inputSchema: AnalyzeProjectTechStackInputSchema,
    outputSchema: AnalyzeProjectTechStackOutputSchema,
  },
  async (input) => {
    const {output} = await analyzeProjectTechStackPrompt(input);
    return output!;
  }
);
