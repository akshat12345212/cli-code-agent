import chalk from 'chalk';
import ora, { type Ora } from 'ora';

const SPINNERS: Ora[] = [];

/**
 * Shows a loading spinner with the given text.
 */
export function startSpinner(text: string): Ora {
  const spinner = ora(text).start();
  SPINNERS.push(spinner);
  return spinner;
}

/**
 * Stops the most recently created spinner.
 */
export function stopSpinner(success = true, text?: string) {
  const spinner = SPINNERS.pop();
  if (spinner) {
    if (success) {
      spinner.succeed(text);
    } else {
      spinner.fail(text);
    }
  }
}

/**
 * Print regular text
 */
export function logInfo(text: string) {
  console.log(chalk.cyan(text));
}

/**
 * Print agent messages
 */
export function logAgent(text: string) {
  console.log(chalk.blue.bold('\n[Agent]: ') + text);
}

/**
 * Print errors
 */
export function logError(text: string) {
  console.log(chalk.red.bold('\n[Error]: ') + chalk.red(text));
}

/**
 * Print tool execution info
 */
export function logTool(toolName: string, args: any) {
  console.log(chalk.yellow(`\n🔧 Running Tool: ${toolName}...`));
  // console.log(chalk.gray(`Args: ${JSON.stringify(args, null, 2)}`));
}
