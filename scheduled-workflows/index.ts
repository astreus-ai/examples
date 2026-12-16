import { config } from 'dotenv';
import { Agent, Graph, parseScheduleString } from '@astreus-ai/astreus';

// Load environment variables
config();

// Astreus parses schedule strings and records them on graph nodes, but graph.run() does not wait
// for them: each node runs as soon as the nodes it depends on have finished. To start this
// pipeline at a specific time, trigger the script from cron, a job queue or another scheduler.
const steps = [
  {
    name: 'Content Research',
    prompt: 'Research trending topics in AI and technology. Find 3-5 compelling topics for blog content.',
    schedule: 'after:5s',
    dependsOn: [] as string[]
  },
  {
    name: 'Content Creation',
    prompt: 'Based on the research findings, create a short blog post summary on one of the trending topics.',
    schedule: 'after:10s',
    dependsOn: ['Content Research']
  },
  {
    name: 'SEO Optimization',
    prompt: 'Optimize the blog post for SEO: add meta description and keywords.',
    schedule: 'after:15s',
    dependsOn: ['Content Creation']
  },
  {
    name: 'Content Publishing',
    prompt: 'Create a social media post for the optimized content.',
    schedule: 'after:20s',
    dependsOn: ['SEO Optimization']
  }
];

async function main() {
  // Validate every schedule string up front, so a typo fails before any model call
  for (const step of steps) {
    const parsed = parseScheduleString(step.schedule);
    if (!parsed.isValid) {
      throw new Error(`Invalid schedule "${step.schedule}" for ${step.name}: ${parsed.error}`);
    }
  }

  const agent = await Agent.create({
    name: 'ContentAgent',
    model: 'gpt-4o',
    systemPrompt: 'You are a content creation specialist.'
  });

  try {
    const graph = new Graph({
      name: 'Content Pipeline',
      description: 'Content pipeline whose steps run in dependency order',
      maxConcurrency: 2
    }, agent);

    // dependsOn takes node names, so each step waits for the one before it
    for (const step of steps) {
      graph.addTaskNode({
        name: step.name,
        prompt: step.prompt,
        schedule: step.schedule,
        dependsOn: step.dependsOn
      });
    }

    console.log('Running the content pipeline in dependency order:');
    for (const step of steps) {
      console.log(`- ${step.name} (schedule "${step.schedule}" is recorded, not waited for)`);
    }
    console.log();

    // Run the graph and get results
    const result = await graph.run();

    // Display execution results
    console.log('\n=== Workflow Execution Results ===');
    console.log('Success:', result.success);
    console.log(`Completed: ${result.completedNodes} tasks`);
    console.log(`Failed: ${result.failedNodes} tasks`);
    console.log(`Duration: ${result.duration}ms`);

    // Display each task result
    if (result.results) {
      console.log('\n=== Task Results ===');
      for (const [nodeId, nodeResult] of Object.entries(result.results)) {
        console.log(`\n[${nodeId}]:`);
        console.log(nodeResult);
      }
    }

    // Check for errors
    if (result.errors && Object.keys(result.errors).length > 0) {
      console.log('\n=== Errors ===');
      for (const [nodeId, error] of Object.entries(result.errors)) {
        console.log(`[${nodeId}]: ${error}`);
      }
    }

    console.log('\nContent pipeline finished.');
  } finally {
    // destroy() closes the database pool so the process can exit; stored memories are kept
    await agent.destroy();
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
