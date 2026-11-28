# cli-code-agent

A lightweight coding agent that lives in your terminal. Describe a task in plain English and the agent explores your project, edits files, and runs commands to get it done, powered by Claude.

## Features

- **Agentic loop**: the model decides which tools to call and iterates until the task is done
- **Six built-in tools**: `list_dir`, `read_file`, `write_file`, `edit_file`, `search`, `run_command`
- **Safe by default**: every file write, edit, and shell command asks for your approval
- **Sandboxed paths**: file access is restricted to the directory you launch it from
- **Two modes**: interactive REPL or one-shot command
- **Tiny codebase**: about 300 lines of TypeScript, easy to read and extend

## Requirements

- Node.js 18 or newer
- An Anthropic API key ([get one here](https://console.anthropic.com/))

## Installation

```bash
git clone https://github.com/akshat12345212/cli-code-agent.git
cd cli-code-agent
npm install
npm run build
```

Optionally install the `code-agent` command globally:

```bash
npm link
```

## Configuration

```bash
export ANTHROPIC_API_KEY="sk-ant-..."
export CODE_AGENT_MODEL="claude-sonnet-5-5"   # optional, this is the default
```

## Usage

Run it from inside the project you want it to work on.

**Interactive mode**

```bash
code-agent
> add input validation to src/api/users.ts
> now write tests for it and run them
```

**One-shot mode**

```bash
code-agent "fix the failing test in tests/parser.test.ts"
```

**Development (no build step)**

```bash
npm run dev
```

### Approval prompts

Before changing anything, the agent asks:

```
Run command: npm test  [y/N/a(lways)]
```

- `y` approves this action only
- `a` approves everything for the rest of the session
- anything else denies it

Start with `--yes` to auto-approve all actions (use with care):

```bash
code-agent --yes "refactor utils.ts to use async/await"
```

### Commands

| Command  | Description                |
| -------- | -------------------------- |
| `/reset` | Clear conversation history |
| `/exit`  | Quit                       |

## Project structure

```
src/
  index.ts   CLI entry point: REPL, one-shot mode, approval prompts
  agent.ts   Agent loop: calls the model, runs tools, feeds results back
  tools.ts   Tool schemas and implementations
```

## Adding a tool

1. Add a schema to `toolDefs` in `src/tools.ts`
2. Add a matching `case` in `runTool`
3. Rebuild with `npm run build`

## Safety notes

- File paths are confined to the current working directory.
- Shell commands run with your user permissions and a 60 second timeout. Review them before approving.
- Don't use `--yes` on codebases or machines you can't afford to break.

## License

MIT
