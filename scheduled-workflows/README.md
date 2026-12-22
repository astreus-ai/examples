# Scheduled Workflows

This project builds a four-step content pipeline as a graph workflow whose steps are chained with `dependsOn`, and shows how schedule strings such as `after:5s` are validated and attached to graph nodes using the Astreus AI framework.

> **Schedules are not executed.** Astreus parses schedule strings and records them on graph nodes, but `graph.run()` does not wait for them. Every step runs as soon as the steps it depends on have finished, so the whole pipeline starts immediately. To run it at a specific time, trigger the script from cron, a job queue or another scheduler.

## Features

- **Dependency Management**: Each step waits for the step it depends on, referenced by node name in `dependsOn`
- **Schedule Validation**: Schedule strings are checked with `parseScheduleString()` before any model call
- **Pipeline Orchestration**: Research, writing, SEO and publishing steps run as one graph

## Installation

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables:
```bash
cp .env.example .env
```

3. Edit the `.env` file and add your API keys

## Running

```bash
npm run dev
```

## Code Explanation

The example defines four steps (research, content creation, SEO optimization and publishing), validates each step's schedule string with `parseScheduleString()`, and adds the steps to a graph with `addTaskNode()`. Each step names the previous one in `dependsOn`, so `graph.run()` executes them in that order and prints every step's result. The `schedule` values stay on the nodes as information for an external scheduler; they do not delay execution.

## Environment Variables

```bash
OPENAI_API_KEY=sk-your-openai-api-key-here
DB_URL=sqlite://./astreus.db
NODE_ENV=development
```

## More Information

- [Astreus AI Documentation](https://astreus.pzza.works/docs)
- [Scheduler Features](https://astreus.pzza.works/docs/framework/scheduler)
- [GitHub Repository](https://github.com/astreus-ai/astreus)
