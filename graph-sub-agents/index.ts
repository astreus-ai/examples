import { config } from 'dotenv';
import { Agent, Graph } from '@astreus-ai/astreus';

// Load environment variables
config();

async function main() {
  // Keep every agent created below, so all of them are destroyed at the end
  const agents: Agent[] = [];

  try {
    // Create specialized sub-agents
    const researcher = await Agent.create({
      name: 'ResearchSpecialist',
      model: 'gpt-4o',
      systemPrompt: 'You conduct thorough research and gather comprehensive information.',
      knowledge: true,
      memory: true
    });
    agents.push(researcher);

    const analyst = await Agent.create({
      name: 'DataAnalyst',
      model: 'gpt-4o',
      systemPrompt: 'You analyze data and provide actionable insights.',
      useTools: true
    });
    agents.push(analyst);

    const writer = await Agent.create({
      name: 'ContentWriter',
      model: 'claude-sonnet-5',
      systemPrompt: 'You create compelling, well-structured content.',
      vision: true
    });
    agents.push(writer);

    // Create main coordinator agent with sub-agents
    const coordinator = await Agent.create({
      name: 'ProjectCoordinator',
      model: 'gpt-4o',
      systemPrompt: 'You coordinate complex projects using specialized sub-agents.',
      subAgents: [researcher, analyst, writer]
    });
    agents.push(coordinator);

    // Create graph with sub-agent awareness
    const projectGraph = new Graph({
      name: 'Market Analysis Project',
      subAgentAware: true,
      maxConcurrency: 2
    }, coordinator);

    // Add tasks that leverage sub-agents
    const researchTask = projectGraph.addTaskNode({
      name: 'Market Research',
      prompt: 'Research the AI healthcare market, including key players, market size, and growth trends',
      useSubAgents: true,
      subAgentDelegation: 'auto'
    });

    const analysisTask = projectGraph.addTaskNode({
      name: 'Data Analysis',
      prompt: 'Analyze the research data and identify key opportunities and challenges',
      dependencies: [researchTask],
      useSubAgents: true,
      subAgentCoordination: 'parallel'
    });

    const reportTask = projectGraph.addTaskNode({
      name: 'Executive Report',
      prompt: 'Create a comprehensive executive report with recommendations',
      dependencies: [analysisTask],
      useSubAgents: true
    });

    // Execute the graph with intelligent sub-agent coordination
    const result = await projectGraph.run();

    // Display results
    console.log('Project completed:', result.success);
    console.log(`Tasks completed: ${result.completedNodes}/${result.completedNodes + result.failedNodes}`);
    console.log(`Duration: ${result.duration}ms`);

    // Display task results
    if (result.results) {
      console.log('\nTask Results:');
      for (const [nodeId, nodeResult] of Object.entries(result.results)) {
        console.log(`\n${nodeId}:`, nodeResult);
      }
    }

    // Get the final report from the last task
    const finalReport = result.results?.[reportTask];
    if (finalReport) {
      console.log('\n=== Final Executive Report ===');
      console.log(finalReport);
    }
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