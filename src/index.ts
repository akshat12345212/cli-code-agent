import dotenv from 'dotenv';
import { Agent } from './agent.js';
import chalk from 'chalk';

// Load environment variables from .env
dotenv.config();

const main = async () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.error(chalk.red.bold('\n[Error]: GEMINI_API_KEY is missing from environment variables.'));
    console.log(chalk.yellow('Please create a .env file and add: GEMINI_API_KEY=your_key_here\n'));
    process.exit(1);
  }

  const agent = new Agent(apiKey);
  await agent.run();
};

main().catch(err => {
  console.error(chalk.red('\nFatal Error:'), err);
  process.exit(1);
});
