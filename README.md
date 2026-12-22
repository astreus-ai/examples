# Astreus AI Examples

Runnable example projects for the [Astreus AI](https://github.com/astreus-ai/astreus) framework ([`@astreus-ai/astreus`](https://www.npmjs.com/package/@astreus-ai/astreus)). Each folder is a small, self-contained TypeScript project that shows one feature, from a first agent to graph workflows, sub-agents and MCP.

[![License: MIT](https://img.shields.io/github/license/astreus-ai/examples)](LICENSE)
[![GitHub Discussions](https://img.shields.io/badge/discussions-GitHub-blue?logo=github)](https://github.com/astreus-ai/examples/discussions)

## Requirements

- Node.js 22 or newer.
- An OpenAI API key. Two examples also need an Anthropic API key, and the knowledge example needs PostgreSQL with pgvector (see the table below).

## Running an example

```bash
git clone https://github.com/astreus-ai/examples.git astreus-examples
cd astreus-examples/your-first-agent
npm install
cp .env.example .env   # then add your API keys
npm run dev
```

`npm run dev` (or `npm start`) runs `index.ts` with `ts-node`, and `npm run typecheck` checks it with `tsc --noEmit`. Each example loads its `.env` with `dotenv` and stores its data in a local SQLite file, `astreus.db`, unless you change `DB_URL`. Every folder has its own README with a walkthrough of the code.

## Examples

### Beginner

| Example | What it shows | Needs |
|---------|---------------|-------|
| [your-first-agent](./your-first-agent) | Create an agent and run a single task with `createTask()` and `executeTask()` | OpenAI key |
| [agent-with-memory](./agent-with-memory) | Turn on `memory` so the agent recalls details from an earlier message | OpenAI key |
| [agent-with-knowledge](./agent-with-knowledge) | Load a PDF into the knowledge base with `addKnowledgeFromFile()` and answer questions from it | OpenAI key, PostgreSQL with pgvector (`KNOWLEDGE_DB_URL`) |
| [agent-with-vision](./agent-with-vision) | Turn on `vision` and analyze an image passed as an attachment | OpenAI key |

### Intermediate

| Example | What it shows | Needs |
|---------|---------------|-------|
| [basic-graphs](./basic-graphs) | A two-step graph workflow where a summary task depends on a research task | OpenAI key |
| [sub-agents-basic](./sub-agents-basic) | A coordinator that delegates to a researcher and a writer with `delegation: 'auto'` | OpenAI key |
| [task-attachments](./task-attachments) | One task with code, image, JSON and Markdown attachments | OpenAI key |
| [custom-plugins](./custom-plugins) | Define a tool with typed parameters, bundle it as a plugin and let the agent call it | OpenAI key |
| [agent-persistence](./agent-persistence) | Create an agent with memory, destroy it, then load it again with `Agent.findByName()` and recall what it stored | OpenAI key |

### Advanced

| Example | What it shows | Needs |
|---------|---------------|-------|
| [complex-workflows](./complex-workflows) | A graph pipeline where a researcher agent and a writer agent each run one step | OpenAI key |
| [graph-sub-agents](./graph-sub-agents) | A sub-agent-aware graph whose tasks are delegated to specialist agents, with `maxConcurrency: 2` | OpenAI and Anthropic keys |
| [sub-agents-advanced](./sub-agents-advanced) | A coordinator with three specialist sub-agents on different providers, run with sequential coordination | OpenAI and Anthropic keys |
| [scheduled-workflows](./scheduled-workflows) | Graph task nodes chained by `dependsOn`, with `after:` schedule strings validated by `parseScheduleString()` but not executed (see the note below) | OpenAI key |
| [context-compression](./context-compression) | A 20-message conversation with `autoContextCompression` turned on | OpenAI key |
| [mcp-integration](./mcp-integration) | Start the MCP filesystem server with `npx`, then read `info.txt` and write a summary file in a graph workflow | OpenAI key, network access for `npx` |

## Notes

- **Framework version.** Every example pins `@astreus-ai/astreus` 0.6.5 in its `package.json` and only uses model ids from that release's model catalog.
- **Teardown.** Every example calls `agent.destroy()` on each agent it creates, in a `finally` block, so the process exits on its own when the example finishes or fails. Since 0.6.4, `destroy()` saves unsaved context and closes the database connection pool, and keeps the agent's stored memories; delete them explicitly with `clearMemories()` or `clearAll()`. Destroying a coordinator does not destroy its sub-agents, so destroy each one.
- **Schedules.** The framework parses schedule strings and records them on graph nodes, but does not execute them. The `scheduled-workflows` nodes run in dependency order as soon as `graph.run()` is called, not at the scheduled times; trigger the script from cron or another scheduler to run it at a specific time.

## Related projects

| Project | Description |
|---------|-------------|
| [astreus](https://github.com/astreus-ai/astreus) | The framework, published as [`@astreus-ai/astreus`](https://www.npmjs.com/package/@astreus-ai/astreus) |
| [astreus-cli](https://github.com/astreus-ai/astreus-cli) | Interactive terminal chat, published as [`@astreus-ai/astreus-cli`](https://www.npmjs.com/package/@astreus-ai/astreus-cli) |
| [create-astreus-agent](https://github.com/astreus-ai/create-astreus-agent) | Project scaffolder, published as [`@astreus-ai/create-astreus-agent`](https://www.npmjs.com/package/@astreus-ai/create-astreus-agent) |

Documentation: [astreus.pzza.works/docs](https://astreus.pzza.works/docs), including an [examples guide](https://astreus.pzza.works/docs/examples).

## Community

- Questions and ideas: [GitHub Discussions](https://github.com/astreus-ai/examples/discussions)
- Problems with an example: [GitHub Issues](https://github.com/astreus-ai/examples/issues)

## Security

Please do not report security vulnerabilities in public issues. Report them privately through [GitHub private vulnerability reporting](https://github.com/astreus-ai/examples/security/advisories/new).

## Contributing

New examples and fixes are welcome. Keep each example self-contained, with its own `package.json`, `.env.example`, `tsconfig.json` and README, destroy every agent it creates, and add it to the table above.

1. Fork the repository and create a branch from `main`.
2. Make your change, run `npm run typecheck`, and run the example to check that it works.
3. Open a pull request that explains what changed and why.

## License

[MIT](LICENSE)
