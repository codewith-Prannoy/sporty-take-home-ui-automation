const appConfig = require('../../src/config/app.config');
const HomePage = require('../../src/pages/home.page');
const SearchPage = require('../../src/pages/search.page');
const StreamerPage = require('../../src/pages/streamer.page');
const PopupHandler = require('../../src/utils/popup.handler');
const { takeScreenshot } = require('../../src/utils/screenshot.util');
const logger = require('../../src/utils/logger.util');
const {
  assertCurrentUrlContains,
  assertCurrentUrlExcludes,
  assertElementDisplayed,
  assertFileExists,
  assertGreaterThan
} = require('../../src/utils/assertion.util');

const homePage = new HomePage();
const searchPage = new SearchPage();
const streamerPage = new StreamerPage();
const popupHandler = new PopupHandler();

describe('Twitch assignment flow', () => {
  it('searches for StarCraft II and opens a streamer page', async function () {
    this.retries(appConfig.uiRetries);

    logger.info('[Assignment] Step 1: Open Twitch in mobile emulation');
    await homePage.openHome();
    await assertCurrentUrlContains('Twitch home URL contains twitch.tv', 'twitch.tv');
    await assertElementDisplayed('Twitch home page body is displayed', homePage.pageRoot);

    logger.info('[Assignment] Step 2: Open search');
    await homePage.clickSearch();
    await assertElementDisplayed(
      'Search input is displayed after opening search',
      await searchPage.getSearchInput()
    );

    logger.info(`[Assignment] Step 3: Search for ${appConfig.searchTerm}`);
    await searchPage.searchFor(appConfig.searchTerm);

    logger.info('[Assignment] Step 4: Wait for search results');
    const firstSearchResult = await searchPage.waitForResults();
    await assertElementDisplayed('Search results are displayed for the search term', firstSearchResult);

    logger.info('[Assignment] Step 5: Scroll down twice');
    const scrollPositionBefore = await browser.execute(() => window.scrollY);
    const visibleResultAfterScroll = await searchPage.scrollResults(2);
    const scrollPositionAfter = await browser.execute(() => window.scrollY);
    await assertGreaterThan(
      'Search results page scroll position increases after two scroll actions',
      scrollPositionAfter,
      scrollPositionBefore
    );
    await assertElementDisplayed('A search result remains visible after scrolling', visibleResultAfterScroll);

    logger.info('[Assignment] Step 6: Select one streamer/channel result');
    await searchPage.selectFirstAvailableStreamer();

    logger.info('[Assignment] Step 7: Handle modal/popup if present');
    await popupHandler.handleIfPresent();

    logger.info('[Assignment] Step 8: Wait for streamer page and player');
    await streamerPage.waitForStreamerPage();
    await assertCurrentUrlContains('Streamer page URL remains on Twitch', 'twitch.tv');
    await assertCurrentUrlExcludes('Streamer page URL is not the search page', '/search');
    await assertCurrentUrlExcludes('Streamer page URL is not a directory page', '/directory');
    const player = await streamerPage.waitForVideoOrPlayer();
    await assertElementDisplayed('Streamer video or player area is displayed', player);

    logger.info('[Assignment] Step 9: Take final screenshot');
    const screenshotPath = await takeScreenshot('twitch-assignment-streamer-page');
    await assertFileExists('Final assignment screenshot file is created', screenshotPath);
  });
});
