import fs from 'fs/promises';
import path from 'path';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

export const toolsDeclarations = [
  {
    name: 'readFile',
    description: 'Read the contents of a local file',
    parameters: {
      type: 'OBJECT',
      properties: {
        path: {
          type: 'STRING',
          description: 'The absolute or relative path to the file to read',
        },
      },
      required: ['path'],
    },
  },
  {
    name: 'writeFile',
    description: 'Write content to a file. Overwrites the file if it exists.',
    parameters: {
      type: 'OBJECT',
      properties: {
        path: {
          type: 'STRING',
          description: 'The absolute or relative path where to write',
        },
        content: {
          type: 'STRING',
          description: 'The content to write into the file',
        },
      },
      required: ['path', 'content'],
    },
  },
  {
    name: 'runCommand',
    description: 'Run a shell command in the terminal and return its stdout',
    parameters: {
      type: 'OBJECT',
      properties: {
        command: {
          type: 'STRING',
          description: 'The shell command to execute',
        },
      },
      required: ['command'],
    },
  },
  {
    name: 'listDirectory',
    description: 'List the files and folders in a local directory',
    parameters: {
      type: 'OBJECT',
      properties: {
        dirPath: {
          type: 'STRING',
          description: 'The path of the directory',
        },
      },
      required: ['dirPath'],
    },
  }
];

export const executeTool = async (name: string, args: Record<string, any>): Promise<any> => {
  switch (name) {
    case 'readFile': {
      try {
        const content = await fs.readFile(args.path, 'utf8');
        return { success: true, content };
      } catch (e: any) {
        return { success: false, error: e.message };
      }
    }
    case 'writeFile': {
      try {
        const dir = path.dirname(args.path);
        await fs.mkdir(dir, { recursive: true });
        await fs.writeFile(args.path, args.content, 'utf8');
        return { success: true };
      } catch (e: any) {
        return { success: false, error: e.message };
      }
    }
    case 'runCommand': {
      try {
        const { stdout, stderr } = await execAsync(args.command);
        return { success: true, stdout, stderr };
      } catch (e: any) {
        return { success: false, error: e.message, stderr: e.stderr };
      }
    }
    case 'listDirectory': {
      try {
        const files = await fs.readdir(args.dirPath, { withFileTypes: true });
        const list = files.map(f => `${f.isDirectory() ? '[DIR]' : '[FILE]'} ${f.name}`);
        return { success: true, files: list };
      } catch (e: any) {
        return { success: false, error: e.message };
      }
    }
    default:
      return { success: false, error: `Tool ${name} not found.` };
  }
};
