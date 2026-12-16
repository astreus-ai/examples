import { config } from 'dotenv';
import { Agent } from '@astreus-ai/astreus';

// Load environment variables
config();

async function main() {
  const agent = await Agent.create({
    name: 'MyFirstAgent',
    model: 'gpt-4o',
    systemPrompt: 'You are a helpful assistant.'
  });

  try {
    // Create and execute a task
    const task = await agent.createTask({
      prompt: "Hello, introduce yourself"
    });

    const result = await agent.executeTask(task.id);
    console.log(result.response);
  } finally {
    // destroy() closes the database pool so the process can exit; stored memories are kept
    await agent.destroy();
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});