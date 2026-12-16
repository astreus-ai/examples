import { config } from 'dotenv';
import { Agent, Graph } from '@astreus-ai/astreus';

// Load environment variables
config();

async function main() {
  // Keep every agent created below, so all of them are destroyed at the end
  const agents: Agent[] = [];

  try {
    // Create specialized agents
    const researcher = await Agent.create({
      name: 'Researcher',
      model: 'gpt-4o',
      systemPrompt: 'You research topics thoroughly.'
    });
    agents.push(researcher);

    const writer = await Agent.create({
      name: 'Writer',
      model: 'gpt-4o',
      systemPrompt: 'You create engaging content.'
    });
    agents.push(writer);

    // Create workflow pipeline
    const pipeline = new Graph({
      name: 'content-pipeline'
    }, researcher);

    // Define workflow steps
    const research = pipeline.addTaskNode({
      prompt: 'Research AI trends in 2024',
      agentId: researcher.id
    });

    const article = pipeline.addTaskNode({
      prompt: 'Write an article based on the research',
      agentId: writer.id,
      dependencies: [research]
    });

    // Execute the workflow
    const results = await pipeline.run();

    // Parse the result and extract the response
    if (results.success && results.results[article]) {
      const articleResult = JSON.parse(results.results[article] as string);
      console.log('Article completed:', articleResult.response);
    } else {
      console.log('Workflow failed or no article available');
      console.log('Errors:', results.errors);
    }
  } finally {
    // destroy() closes the database pool so the process can exit; stored memories are kept.
    // Destroy in reverse creation order; a failed destroy does not skip the others.
    for (const agent of agents.reverse()) {
      await agent.destroy().catch((error: unknown) => console.error('Failed to destroy agent:', error));
    }
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});