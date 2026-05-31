const BasePage = require('./base.page');
const appConfig = require('../config/app.config');
const { takeScreenshot } = require('../utils/screenshot.util');
const PopupHandler = require('../utils/popup.handler');
const logger = require('../utils/logger.util');

class StreamerPage extends BasePage {
  constructor() {
    super();
    this.popupHandler = new PopupHandler();
  }

  get playerCandidates() {
    return [
      '[data-a-target="video-player"]',
      '[data-a-target="player-overlay-click-handler"]',
      '[data-a-target="channel-player"]',
      'video'
    ];
  }

  async waitForStreamerPage() {
    logger.info('[StreamerPage] Waiting for streamer/channel page URL');
    await browser.waitUntil(async () => {
      const currentUrl = await browser.getUrl();
      return currentUrl.includes('twitch.tv/')
        && !currentUrl.includes('/search')
        && !currentUrl.includes('/directory');
    }, {
      timeout: appConfig.defaultTimeout,
      interval: appConfig.streamerUrlWaitInterval,
      timeoutMsg: `Streamer or channel page did not load within ${appConfig.defaultTimeout}ms.`
    });

    await this.popupHandler.handleIfPresent();
    await this.waitForVideoOrPlayer();
    logger.info('[StreamerPage] Capturing post-load screenshot');
    await takeScreenshot('streamer-page-loaded');
  }

  async waitForVideoOrPlayer() {
    logger.info('[StreamerPage] Waiting for video/player/container area');
    const player = await this.findFirstDisplayed(this.playerCandidates, appConfig.defaultTimeout);

    if (!player) {
      throw new Error(
        `Video, player, or channel content area was not displayed. Tried selectors: ${this.playerCandidates.join(', ')}`
      );
    }

    return player;
  }

  async findFirstDisplayed(selectors, timeout = appConfig.defaultTimeout) {
    let visibleElement = null;

    await browser.waitUntil(async () => {
      for (const selector of selectors) {
        const element = await $(selector);

        if (await element.isExisting() && await element.isDisplayed()) {
          visibleElement = element;
          return true;
        }
      }

      return false;
    }, {
      timeout,
      interval: appConfig.waitInterval,
      timeoutMsg: `No matching visible StreamerPage element was found. Tried selectors: ${selectors.join(', ')}`
    }).catch(() => {});

    return visibleElement;
  }
}

module.exports = StreamerPage;
