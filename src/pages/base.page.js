const appConfig = require('../config/app.config');
const logger = require('../utils/logger.util');

class BasePage {
  async open(path = '/') {
    logger.info(`[BasePage] Opening: ${path}`);
    await browser.url(path);
  }

  async waitForDisplayed(element, timeout = appConfig.defaultTimeout) {
    await element.waitForDisplayed({
      timeout,
      timeoutMsg: `Element was not displayed within ${timeout}ms.`
    });
  }

  async waitForClickable(element, timeout = appConfig.defaultTimeout) {
    await element.waitForClickable({
      timeout,
      timeoutMsg: `Element was not clickable within ${timeout}ms.`
    });
  }

  async click(element) {
    logger.info('[BasePage] Clicking element');
    await this.waitForClickable(element);
    await element.click();
  }

  async setValue(element, value) {
    logger.info(`[BasePage] Setting value: ${value}`);
    await this.waitForDisplayed(element);
    await element.setValue(value);
  }

  async safeClick(element) {
    logger.info('[BasePage] Safely clicking element');
    await this.waitForDisplayed(element);
    await element.scrollIntoView({ block: 'center', inline: 'center' });
    await this.waitForClickable(element);
    await element.click();
  }

  async scrollByPixels(y) {
    logger.info(`[BasePage] Scrolling by ${y} pixels`);
    await browser.execute((scrollY) => {
      window.scrollBy(0, scrollY);
    }, y);
  }

  async scrollNTimes(times, pixels) {
    logger.info(`[BasePage] Scrolling ${times} time(s) by ${pixels} pixels`);
    for (let count = 0; count < times; count += 1) {
      await this.scrollByPixels(pixels);
    }
  }
}

module.exports = BasePage;
