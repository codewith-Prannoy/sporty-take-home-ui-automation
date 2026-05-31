const appConfig = require('../../src/config/app.config');
const HomePage = require('../../src/pages/home.page');
const SearchPage = require('../../src/pages/search.page');
const {
  assertCurrentUrlContains,
  assertElementDisplayed,
  assertGreaterThan
} = require('../../src/utils/assertion.util');

const homePage = new HomePage();
const searchPage = new SearchPage();

describe('Twitch mobile search', () => {
  it('searches for StarCraft II and displays results', async () => {
    await homePage.openHome();
    await assertCurrentUrlContains('Twitch home URL contains twitch.tv', 'twitch.tv');
    await assertElementDisplayed('Twitch home page body is displayed', homePage.pageRoot);

    await homePage.clickSearch();
    await assertElementDisplayed(
      'Search input is displayed after opening search',
      await searchPage.getSearchInput()
    );

    await searchPage.searchFor(appConfig.searchTerm);

    const firstSearchResult = await searchPage.waitForResults();
    await assertElementDisplayed('Search results are displayed for the search term', firstSearchResult);

    const scrollPositionBefore = await browser.execute(() => window.scrollY);
    const visibleResult = await searchPage.scrollResults(appConfig.searchScrollTimes);
    const scrollPositionAfter = await browser.execute(() => window.scrollY);

    await assertGreaterThan(
      'Search results page scroll position increases after configured scroll actions',
      scrollPositionAfter,
      scrollPositionBefore
    );
    await assertElementDisplayed('A search result remains visible after scrolling', visibleResult);
  });
});
