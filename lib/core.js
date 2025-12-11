const { simpleGit } = require('simple-git');
const { format, subDays, parseISO } = require('date-fns');
const fs = require('fs');
const path = require('path');
class StreakRestorerCore {
  constructor(repoPath = process.cwd()) {
    this.git = simpleGit({
      baseDir: repoPath,
      unsafe: {
        allowUnsafeAskPass: true,
        allowUnsafePager: true
      }
    });
    this.repoPath = repoPath;
    this.logFile = path.join(repoPath, 'contributions.log');
  }
  async detectMostRecentGap() {
    const logs = await this.git.log(['--all', '--format=%ai']);
    const commitDates = new Set(
      logs.all.map(log => format(parseISO(log.date), 'yyyy-MM-dd'))
    );
    let checkDate = subDays(new Date(), 1);
    for (let i = 0; i < 30; i++) {
      const dateStr = format(checkDate, 'yyyy-MM-dd');
      if (!commitDates.has(dateStr)) {
        return dateStr;
      }
      checkDate = subDays(checkDate, 1);
    }
    return null;
  }
  async restoreStreak(dateStr, message = 'Restore streak', timeStr = null) {
    const time = timeStr || this.getRandomTime();
    const fullDateStr = `${dateStr}T${time}`;
    const logEntry = `[${new Date().toISOString()}] Restore streak for ${dateStr}\n`;
    fs.appendFileSync(this.logFile, logEntry);
    await this.git.add(this.logFile);
    const env = {
      PATH: process.env.PATH,
      HOME: process.env.HOME,
      GIT_AUTHOR_DATE: fullDateStr,
      GIT_COMMITTER_DATE: fullDateStr,
    };
    try {
      await this.git.env(env).commit(message);
      return { success: true, date: fullDateStr, message };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }
  getRandomTime() {
    const hours = String(Math.floor(Math.random() * 8) + 9).padStart(2, '0');
    const minutes = String(Math.floor(Math.random() * 60)).padStart(2, '0');
    const seconds = String(Math.floor(Math.random() * 60)).padStart(2, '0');
    return `${hours}:${minutes}:${seconds}`;
  }
}
module.exports = StreakRestorerCore;
