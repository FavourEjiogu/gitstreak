#!/usr/bin/env node
const { Command } = require('commander');
const chalk = require('chalk');
const figlet = require('figlet');
const StreakRestorerCore = require('./lib/core');
const program = new Command();
const MELLO_ATTRIBUTION = "Favour Larence Ejiogu (Mello)";
function displayBanner() {
  const banner = figlet.textSync('gitstreak', {
    font: 'Slant',
    horizontalLayout: 'default',
    verticalLayout: 'default'
  });
  console.log(chalk.bgBlack.white(banner));
  console.log('Restore GitHub contribution streaks via backdated commits.');
  console.log(`Attribution: ${MELLO_ATTRIBUTION}`);
  console.log('\n');
}
program.addHelpText('before', () => {
  const banner = figlet.textSync('gitstreak', {
    font: 'Slant',
    horizontalLayout: 'default',
    verticalLayout: 'default'
  });
  return chalk.bgBlack.white(banner) + 
         `\n\nRestore GitHub contribution streaks via backdated commits.\n` +
         `Attribution: ${MELLO_ATTRIBUTION}\n`;
});
program
  .name('gitstreak')
  .description('Restore GitHub contribution streaks.')
  .version('1.0.0');
program
  .command('restore')
  .description('Detect recent gap and execute restoration.')
  .option('-m, --message <msg>', 'Commit message', 'Restore streak')
  .action(async (options) => {
    displayBanner();
    const core = new StreakRestorerCore();
    const gap = await core.detectMostRecentGap();
    if (gap) {
      const result = await core.restoreStreak(gap, options.message);
      if (result.success) {
        console.log(chalk.green(`✔ Streak restored for ${gap}!`));
      }
    }
  });
program
  .command('custom')
  .description('Backdated commit for specific date.')
  .requiredOption('-d, --date <date>', 'Date (YYYY-MM-DD)')
  .option('-m, --message <msg>', 'Message', 'Backdated commit')
  .option('-t, --time <time>', 'Time (HH:mm:ss)')
  .action(async (options) => {
    displayBanner();
    const core = new StreakRestorerCore();
    const result = await core.restoreStreak(options.date, options.message, options.time);
    if (result.success) {
      console.log(chalk.green(`✔ Commit created for ${options.date}!`));
    }
  });
program.parse(process.argv);
