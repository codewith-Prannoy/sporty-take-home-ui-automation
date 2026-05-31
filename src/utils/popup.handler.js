const appConfig = require('../config/app.config');
const logger = require('./logger.util');

class PopupHandler {
  /**
   * Candidate selectors for common Twitch modal close or dismissal controls.
   * @returns {string[]} Selectors checked in priority order.
   */
  get closeButtonCandidates() {
    return [
      'button[aria-label="Close"]',
      'button[aria-label="Dismiss"]',
      'button[aria-label="Not Now"]',
      'button[data-a-target="modal-close"]',
      'button=Close',
      'button=Dismiss',
      'button=Not Now',
      'button=Maybe Later'
    ];
  }

  /**
   * Attempts to close an optional Twitch popup or modal without failing when none is present.
   * @param {number} [timeout=appConfig.popupTimeout] - Maximum time to search for a popup close control.
   * @returns {Promise<boolean>} True when a popup close control was clicked; otherwise false.
   */
  async handleIfPresent(timeout = appConfig.popupTimeout) {
    logger.info('[PopupHandler] Checking for optional Twitch popup/modal');
    const popupCloseButton = await this.findVisibleElement(this.closeButtonCandidates, timeout);

    if (!popupCloseButton) {
      logger.info('[PopupHandler] No popup/modal found');
      return false;
    }

    try {
      logger.info('[PopupHandler] Closing popup/modal');
      await popupCloseButton.scrollIntoView({ block: 'center', inline: 'center' });
      await popupCloseButton.waitForClickable({ timeout: appConfig.popupClickTimeout });
      await popupCloseButton.click();
      return true;
    } catch (error) {
      return false;
    }
  }

  /**
   * Finds the first visible element from a selector list within the provided timeout.
   * @param {string[]} selectors - Selectors to check in order.
   * @param {number} timeout - Maximum wait time in milliseconds.
   * @returns {Promise<WebdriverIO.Element|null>} First visible matching element, or null when none is found.
   */
  async findVisibleElement(selectors, timeout) {
    let visibleElement = null;

    await browser.waitUntil(async () => {
      for (const selector of selectors) {
        try {
          const element = await $(selector);

          if (await element.isExisting() && await element.isDisplayed()) {
            visibleElement = element;
            return true;
          }
        } catch (error) {
          continue;
        }
      }

      return false;
    }, {
      timeout,
      interval: appConfig.waitInterval,
      timeoutMsg: `No popup close control was visible. Tried selectors: ${selectors.join(', ')}`
    }).catch(() => {});

    return visibleElement;
  }
}

module.exports = PopupHandler;
