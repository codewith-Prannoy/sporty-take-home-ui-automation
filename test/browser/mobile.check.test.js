const appConfig = require('../../src/config/app.config');
const logger = require('../../src/utils/logger.util');
const {
  assertGreaterThanOrEqual,
  assertLessThanOrEqual,
  assertMatches
} = require('../../src/utils/assertion.util');

describe('Chrome mobile emulation check', () => {
  it('runs Chrome with a mobile-sized viewport and mobile user agent', async () => {
    await browser.url(appConfig.googleUrl);

    const windowSize = await browser.getWindowSize();

    const { innerWidth, innerHeight, userAgent } = await browser.execute(() => ({
      innerWidth: window.innerWidth,
      innerHeight: window.innerHeight,
      userAgent: navigator.userAgent
    }));

    logger.info(`[Mobile Check] Window size: ${JSON.stringify(windowSize)}`);
    logger.info(`[Mobile Check] Inner viewport: ${innerWidth}x${innerHeight}`);
    logger.info(`[Mobile Check] User agent: ${userAgent}`);

    if (appConfig.debugPauseMs > 0) {
      await browser.pause(appConfig.debugPauseMs);
    }

    await assertGreaterThanOrEqual(
      'Browser window width is within mobile minimum boundary',
      windowSize.width,
      appConfig.mobileMinWindowWidth
    );
    await assertLessThanOrEqual(
      'Browser window width is within mobile maximum boundary',
      windowSize.width,
      appConfig.mobileMaxWindowWidth
    );

    await assertGreaterThanOrEqual(
      'Viewport width is within mobile minimum boundary',
      innerWidth,
      appConfig.mobileMinViewportWidth
    );
    await assertLessThanOrEqual(
      'Viewport width is within mobile maximum boundary',
      innerWidth,
      appConfig.mobileMaxViewportWidth
    );

    await assertGreaterThanOrEqual(
      'Viewport height is within mobile minimum boundary',
      innerHeight,
      appConfig.mobileMinViewportHeight
    );

    await assertMatches(
      'User agent identifies a mobile browser',
      userAgent,
      /Mobile|iPhone|Android/i
    );
  });
});
