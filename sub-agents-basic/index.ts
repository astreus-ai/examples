import { config } from 'dotenv';
import { Agent } from '@astreus-ai/astreus';

// Load environment variables
config();

async function main() {
  // Keep every agent created below, so all of them are destroyed at the end
  const agents: Agent[] = [];

  try {
    // Create specialized sub-agents
    const researcher = await Agent.create({
      name: 'Researcher',
      model: 'gpt-4o',
      systemPrompt: 'You are an expert researcher who gathers comprehensive information.'
    });
    agents.push(researcher);

    const writer = await Agent.create({
      name: 'Writer',
      model: 'gpt-4o',
      systemPrompt: 'You are a skilled writer who creates clear, engaging content.'
    });
    agents.push(writer);

    // Create main coordinator agent
    const mainAgent = await Agent.create({
      name: 'Coordinator',
      model: 'gpt-4o',
      systemPrompt: 'You coordinate tasks between specialized agents.',
      subAgents: [researcher, writer]
    });
    agents.push(mainAgent);

    // Use auto delegation
    const result = await mainAgent.ask(
      'Research artificial intelligence trends and write a summary',
      {
        useSubAgents: true,
        delegation: 'auto'
      }
    );

    console.log('Sub-agent coordination result:', result);
  } finally {
    // destroy() closes the database pool so the process can exit; stored memories are kept.
    // Destroying the coordinator does not destroy its sub-agents, so each one is destroyed here,
    // in reverse creation order; a failed destroy does not skip the others.
    for (const agent of agents.reverse()) {
      await agent.destroy().catch((error: unknown) => console.error('Failed to destroy agent:', error));
    }
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});