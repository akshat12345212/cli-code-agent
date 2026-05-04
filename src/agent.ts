import { GoogleGenAI, Content, FunctionCall, FunctionResponse } from '@google/genai';
import { input, confirm } from '@inquirer/prompts';
import { toolsDeclarations, executeTool } from './tools/index.js';
import { startSpinner, stopSpinner, logInfo, logAgent, logError, logTool } from './ui.js';

export class Agent {
  private ai: GoogleGenAI;
  private history: Content[] = [];
  
  constructor(apiKey: string) {
    this.ai = new GoogleGenAI({ apiKey });
    // Add system instruction as first user message or proper system instruction if supported
    // The current SDK supports setting `systemInstruction` in the config.
  }

  async run() {
    logInfo('Welcome to your Custom CLI Coding Agent!');
    logInfo('Type "exit" or "quit" to stop the agent.\n');

    while (true) {
      const userMessage = await input({ message: 'You:' });
      
      if (userMessage.toLowerCase() === 'exit' || userMessage.toLowerCase() === 'quit') {
        logInfo('Goodbye!');
        break;
      }

      if (!userMessage.trim()) continue;

      this.history.push({ role: 'user', parts: [{ text: userMessage }] });

      await this.processTurn();
    }
  }

  private async processTurn() {
    let turnActive = true;
    
    while (turnActive) {
      const spinner = startSpinner('Agent is thinking...');
      
      try {
        const response = await this.ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: this.history,
          config: {
            systemInstruction: 'You are an elite CLI coding agent. You have tools to manage the file system and run terminal commands. Help the user build projects.',
            tools: [{ functionDeclarations: toolsDeclarations as any }],
          }
        });

        stopSpinner(true);

        const responseMessage = response.candidates?.[0]?.content;
        if (!responseMessage) {
          logError('Empty response from model.');
          break;
        }

        // We must push the model's message exactly as returned to maintain history sequence
        this.history.push(responseMessage);

        const parts = responseMessage.parts || [];
        let hasToolCalls = false;

        for (const part of parts) {
          if (part.text) {
             const text = part.text.trim();
             if (text) {
               logAgent(text);
             }
          }

          if (part.functionCall) {
            hasToolCalls = true;
            await this.handleToolCall(part.functionCall);
          }
        }

        // If no tools were called, the turn is over, wait for user input
        if (!hasToolCalls) {
          turnActive = false;
        }
      } catch (err: any) {
        stopSpinner(false, 'Error getting response');
        logError(err.message || String(err));
        turnActive = false;
      }
    }
  }

  private async handleToolCall(functionCall: FunctionCall) {
    const name = functionCall.name || 'unknown';
    const args = (functionCall.args || {}) as Record<string, any>;
    logTool(name, args);

    let approved = true;
    if (name === 'runCommand') {
      approved = await confirm({ message: `Agent wants to run command: \`${args.command}\`. Allow?`, default: true });
    } else if (name === 'writeFile') {
      approved = await confirm({ message: `Agent wants to write to file: \`${args.path}\`. Allow?`, default: true });
    }

    let result;
    if (approved) {
      const toolSpinner = startSpinner(`Executing ${name}...`);
      result = await executeTool(name, args);
      stopSpinner(true, `Finished executing ${name}`);
    } else {
      result = { success: false, error: 'User denied permission to execute tool.' };
    }

    // Pass the function response back into history
    this.history.push({
      role: 'user',
      parts: [
        {
          functionResponse: {
            name: name,
            response: result
          }
        }
      ]
    });
  }
}
