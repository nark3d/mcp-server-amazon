const __dirname = new URL('.', import.meta.url).pathname

export const IS_BROWSER_VISIBLE = false

/** Use local mock files instead of live scraping */
export const USE_MOCKS = false

export const COOKIES_FILE_PATH = `${__dirname}/../amazonCookies.json`
