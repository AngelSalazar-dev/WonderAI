import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

export interface Tool {
  name: string;
  description: string;
  parameters: any;
  execute: (args: any) => Promise<any> | any;
}

export const tools: Record<string, Tool> = {
  get_current_time: {
    name: 'get_current_time',
    description: 'Get the current local time down to the second',
    parameters: {
      type: 'object',
      properties: {},
      required: [],
      additionalProperties: false,
    },
    execute: () => {
      return { time: new Date().toISOString() };
    },
  },
  consult_skill: {
    name: 'consult_skill',
    description: 'Consult the detailed manual of a specialized skill. Available skills: google-workspace, github-pr, security-review, carrier-management, cloud-security, deep-research.',
    parameters: {
      type: 'object',
      properties: {
        skillName: {
          type: 'string',
          enum: ['google-workspace', 'github-pr', 'security-review', 'carrier-management', 'cloud-security', 'deep-research'],
          description: 'The name of the skill to consult.',
        },
      },
      required: ['skillName'],
      additionalProperties: false,
    },
    execute: ({ skillName }: { skillName: string }) => {
      const skillPath = path.join(process.cwd(), 'src', 'agent', 'skills', `${skillName}.md`);
      if (fs.existsSync(skillPath)) {
        return { content: fs.readFileSync(skillPath, 'utf8') };
      }
      return { error: `Skill "${skillName}" not found.` };
    },
  },
  run_command: {
    name: 'run_command',
    description: 'Execute a command in the local shell. Use this to interact with installed CLIs like gog, gh, git, etc. ALWAYS specify the full command and parameters.',
    parameters: {
      type: 'object',
      properties: {
        command: {
          type: 'string',
          description: 'The shell command to execute.',
        },
      },
      required: ['command'],
      additionalProperties: false,
    },
    execute: ({ command }: { command: string }) => {
      console.log(`[Agent] Executing command: ${command}`);
      try {
        const output = execSync(command, { encoding: 'utf8', stdio: 'pipe' });
        return { output };
      } catch (error: any) {
        return { error: error.message, stdout: error.stdout, stderr: error.stderr };
      }
    },
  },
};

export const toolDefinitionsUrls = Object.values(tools).map((t) => ({
  type: 'function' as const,
  function: {
    name: t.name,
    description: t.description,
    parameters: t.parameters,
  },
}));
