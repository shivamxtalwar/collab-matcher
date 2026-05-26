#!/usr/bin/env node
import { Command } from 'commander';
import chalk from 'chalk';
import * as dotenv from 'dotenv';
import OpenAI from 'openai';

dotenv.config();

const program = new Command();
program
  .name('collab-matcher')
  .description('Calculate audience overlap and ROI for a creator collab.')
  .requiredOption('-c1, --creator1 <name>', 'First creator name')
  .requiredOption('-c2, --creator2 <name>', 'Second creator name')
  .parse(process.argv);

const options = program.opts();

async function run() {
  if (!process.env.OPENAI_API_KEY) {
    console.error(chalk.red('Error: OPENAI_API_KEY environment variable is missing.'));
    process.exit(1);
  }

  const { creator1, creator2 } = options;

  console.log(chalk.blue(`Mocking audience demographics for ${creator1} and ${creator2}...`));
  const demographics1 = { age: '18-24', mainPlatform: 'TikTok', niche: 'Comedy', followers: '1.2M' };
  const demographics2 = { age: '25-34', mainPlatform: 'YouTube', niche: 'Tech', followers: '850K' };

  const prompt = `Calculate the audience overlap and predicted ROI for a collaboration between ${creator1} and ${creator2}.
Creator 1 Demographics: ${JSON.stringify(demographics1)}
Creator 2 Demographics: ${JSON.stringify(demographics2)}

Provide a concise analysis, overlap percentage, and ROI score (1-10). Return a JSON object with keys: "analysis", "overlapPercentage", "roiScore".`;

  const openai = new OpenAI();
  console.log(chalk.blue('Analyzing match with OpenAI...'));

  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: 'You are an influencer marketing analyst.' },
        { role: 'user', content: prompt }
      ],
      response_format: { type: 'json_object' }
    });

    const data = JSON.parse(response.choices[0].message.content);
    console.log(chalk.green('\nCollaboration Analysis:\n'));
    console.log(chalk.yellow(`Overlap Percentage: ${data.overlapPercentage}`));
    console.log(chalk.yellow(`ROI Score: ${data.roiScore}/10`));
    console.log(chalk.white(`\nAnalysis:\n${data.analysis}`));
  } catch (e) {
    console.error(chalk.red('Error analyzing match:'), e.message);
  }
}

run();
