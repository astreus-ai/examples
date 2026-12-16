import { config } from 'dotenv';
import { Agent } from '@astreus-ai/astreus';

// Load environment variables
config();

async function main() {
  // Create and save an agent
  const agent = await Agent.create({
    name: 'ProjectAssistant',
    model: 'gpt-4o',
    memory: true,
    systemPrompt: 'You are a project management assistant.'
  });

  try {
    // Use the agent
    await agent.ask("Remember that our project deadline is March 15th");
    console.log('Agent created and information stored');
  } finally {
    // destroy() closes the database pool so the process can exit; stored memories are kept
    await agent.destroy();
  }

  // Later, load the same agent by name. Its memories were saved to the database,
  // so they survive destroy() and come back with the loaded agent.
  const loadedAgent = await Agent.findByName('ProjectAssistant');
  if (!loadedAgent) {
    throw new Error('ProjectAssistant was not found in the database');
  }

  try {
    const response = await loadedAgent.ask("What is our project deadline?");
    console.log('Loaded agent response:', response); // Should remember March 15th
  } finally {
    await loadedAgent.destroy();
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});