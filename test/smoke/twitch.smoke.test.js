const HomePage = require('../../src/pages/home.page');
const {
  assertCurrentUrlContains,
  assertElementDisplayed,
  assertTitleContains
} = require('../../src/utils/assertion.util');

const homePage = new HomePage();

describe('Twitch mobile smoke', () => {
  it('opens the Twitch homepage', async () => {
    await homePage.openHome();

    await assertCurrentUrlContains('Twitch home URL contains twitch.tv', 'twitch.tv');
    await assertTitleContains('Twitch home page title contains Twitch', 'Twitch');
    await assertElementDisplayed('Twitch home page body is displayed', homePage.pageRoot);
  });
});
