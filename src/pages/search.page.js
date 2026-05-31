const BasePage = require('./base.page');
const appConfig = require('../config/app.config');
const logger = require('../utils/logger.util');

class SearchPage extends BasePage {
  get searchInputCandidates() {
    return [
      'input[aria-label="Search"]',
      'input[placeholder="Search"]',
      'input[type="search"]',
      'input[data-a-target="tw-input"]',
      'input[name="term"]'
    ];
  }

  get resultCandidates() {
    return [
      '[data-a-target*="search-result"]',
      'a[href*="/directory/category/"]',
      'a[href^="/"][aria-label]',
      'main a[href^="/"]'
    ];
  }

  get streamerResultCandidates() {
    return [
      'main a[href^="/"]:not([href*="/directory"]):not([href*="/search"]):not([href="/"])',
      'a[aria-label][href^="/"]:not([href*="/directory"]):not([href*="/search"]):not([href="/"])'
    ];
  }

  async searchFor(term = appConfig.searchTerm) {
    logger.info(`[SearchPage] Searching for: ${term}`);
    const searchInput = await this.getSearchInput();

    if (!searchInput) {
      throw new Error(
        `Search input was not visible. Tried selectors: ${this.searchInputCandidates.join(', ')}`
      );
    }

    await this.setValue(searchInput, term);
    await browser.keys('Enter');
  }

  async getSearchInput() {
    return this.findFirstDisplayed(this.searchInputCandidates);
  }

  async waitForResults() {
    logger.info('[SearchPage] Waiting for search results');
    const result = await this.findFirstDisplayed(this.resultCandidates, appConfig.defaultTimeout);

    if (!result) {
      throw new Error(
        `Search results were not displayed. Tried selectors: ${this.resultCandidates.join(', ')}`
      );
    }

    return result;
  }

  async scrollResults(times = appConfig.searchScrollTimes) {
    logger.info(`[SearchPage] Scrolling search results ${times} time(s)`);
    await this.scrollNTimes(times, appConfig.searchScrollPixels);
    return this.waitForResults();
  }

  async selectFirstAvailableStreamer() {
    logger.info('[SearchPage] Selecting first available streamer/channel result');
    const result = await this.findFirstDisplayed(
      this.streamerResultCandidates,
      appConfig.defaultTimeout
    ) || await this.waitForResults();

    await this.safeClick(result);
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
      timeoutMsg: `No matching visible SearchPage element was found. Tried selectors: ${selectors.join(', ')}`
    }).catch(() => {});

    return visibleElement;
  }
}

module.exports = SearchPage;
