import { config } from 'dotenv';
import { Agent } from '@astreus-ai/astreus';

// Load environment variables
config();

async function main() {
  // Keep every agent created below, so all of them are destroyed at the end
  const agents: Agent[] = [];

  try {
    // Create diverse agent team with different models
    const strategicPlanner = await Agent.create({
      name: 'StrategicPlanner',
      model: 'gpt-4o',  // High reasoning for strategy
      systemPrompt: 'You are a strategic business consultant with deep analytical thinking.',
      memory: true,
      knowledge: true
    });
    agents.push(strategicPlanner);

    const creativeWriter = await Agent.create({
      name: 'CreativeWriter',
      model: 'claude-sonnet-5',  // Excellent for creative writing
      systemPrompt: 'You are a creative copywriter who crafts compelling narratives.',
      vision: true
    });
    agents.push(creativeWriter);

    const dataScientist = await Agent.create({
      name: 'DataScientist',
      model: 'gpt-4o',  // Strong analytical capabilities
      systemPrompt: 'You are a data scientist specializing in statistical analysis and insights.',
      useTools: true
    });
    agents.push(dataScientist);

    const executiveTeam = await Agent.create({
      name: 'ExecutiveTeam',
      model: 'gpt-4o',  // High-level coordination
      systemPrompt: 'You coordinate executive-level strategic initiatives across expert teams.',
      subAgents: [strategicPlanner, creativeWriter, dataScientist]
    });
    agents.push(executiveTeam);

    const businessPlan = await executiveTeam.ask(
      'Develop comprehensive go-to-market strategy for AI-powered healthcare platform',
      {
        useSubAgents: true,
        delegation: 'auto',
        coordination: 'sequential'
      }
    );

    console.log('Business plan completed:', businessPlan);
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