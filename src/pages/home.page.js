const BasePage = require('./base.page');
const appConfig = require('../config/app.config');
const logger = require('../utils/logger.util');

class HomePage extends BasePage {
  get pageRoot() {
    return $('body');
  }

  get searchCandidates() {
    return [
      'button[aria-label="Search"]',
      '[aria-label="Search"]',
      'button[data-a-target="search-button"]',
      'a[aria-label="Search"]',
      'a[aria-label="Browse"]',
      'button[aria-label="Browse"]',
      '[aria-label="Browse"]',
      'a[href="/directory"]',
      'a[href="/directory/all"]',
      'button=Search',
      '=Search',
      '=Browse'
    ];
  }

  get consentCandidates() {
    return [
      'button[aria-label="Accept"]',
      'button[aria-label="Accept cookies"]',
      'button[aria-label="Accept all"]',
      'button[data-a-target="consent-banner-accept"]',
      'button=Accept',
      'button=Accept All',
      'button=I Accept',
      'button=Got it'
    ];
  }

  async openHome() {
    logger.info('[HomePage] Opening Twitch homepage');
    await this.open('/');
    await this.waitForDisplayed(this.pageRoot);
    await this.handleConsentPopup();
  }

  async clickSearch() {
    logger.info('[HomePage] Opening mobile search entry point');
    const searchButton = await this.findFirstDisplayed(this.searchCandidates);

    if (!searchButton) {
      throw new Error(
        `Search entry point was not visible on the Twitch homepage. Tried selectors: ${this.searchCandidates.join(', ')}`
      );
    }

    await this.safeClick(searchButton);
  }

  async handleConsentPopup() {
    logger.info('[HomePage] Checking for consent popup');
    const consentButton = await this.findFirstDisplayed(
      this.consentCandidates,
      appConfig.popupTimeout
    );

    if (consentButton) {
      await this.safeClick(consentButton);
    }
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
      timeoutMsg: `No matching visible HomePage element was found. Tried selectors: ${selectors.join(', ')}`
    }).catch(() => {});

    return visibleElement;
  }
}

module.exports = HomePage;
