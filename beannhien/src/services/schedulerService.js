const cron = require('node-cron');
const newsService = require('./newsService');

/**
 * Scheduled job to publish articles with scheduled status
 * Runs every minute to check for articles that should be published
 */
const publishScheduledArticlesJob = () => {
  // Run every minute
  cron.schedule('* * * * *', async () => {
    try {
      const publishedCount = await newsService.publishScheduledArticles();
      if (publishedCount > 0) {
        console.log(`[Scheduler] Published ${publishedCount} scheduled article(s)`);
      }
    } catch (error) {
      console.error('[Scheduler] Error publishing scheduled articles:', error);
    }
  });

  console.log('[Scheduler] Scheduled article publishing job started');
};

/**
 * Initialize all scheduled jobs
 */
const initScheduler = () => {
  publishScheduledArticlesJob();
  console.log('[Scheduler] All scheduled jobs initialized');
};

module.exports = {
  initScheduler,
  publishScheduledArticlesJob,
};
