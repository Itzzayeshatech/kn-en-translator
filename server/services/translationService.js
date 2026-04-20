/**
 * Translation service abstraction layer.
 * This allows switching between different translation engines (e.g., Free API vs Google Cloud API).
 */

const { translate } = require('google-translate-api-x');

class TranslationService {
  /**
   * Translates text between languages.
   * @param {string} text - The text to translate.
   * @param {string} from - Source language code (e.g., 'kn', 'en').
   * @param {string} to - Destination language code.
   * @returns {Promise<Object>} - Translation result.
   */
  async translate(text, from, to) {
    try {
      // Current implementation using google-translate-api-x (Free)
      // To switch to Google Cloud Translation API, swap this block
      const result = await translate(text, { from, to });
      
      return {
        originalText: text,
        translatedText: result.text,
        from,
        to,
        engine: 'google-translate-api-x'
      };
    } catch (error) {
      console.error('Translation error:', error);
      throw new Error(`Failed to translate: ${error.message}`);
    }
  }
}

module.exports = new TranslationService();
