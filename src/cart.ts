import * as cheerio from 'cheerio'
import fs from 'fs'
import { USE_MOCKS } from './config.js'
import { withPage } from './browser/shared-session.js'
import { visit } from './browser/visit.js'
import { ToolError } from './tools/tool-error.js'

const __dirname = new URL('.', import.meta.url).pathname

interface CartItem {
  title: string
  price: string
  quantity: number
  image?: string
  productUrl?: string
  asin?: string
  availability: string
  isSelected: boolean
}

interface CartContent {
  isEmpty: boolean
  items: CartItem[]
  subtotal?: string
  totalItems?: number
}

export async function getCartContent(origin: string): Promise<CartContent> {
  let html: string
  if (USE_MOCKS) {
    console.error('[INFO][get-cart-content] Fetching cart content from mocks')
    const mockPath = `${__dirname}/../mocks/getCartContent.html`
    html = fs.readFileSync(mockPath, 'utf-8')
  } else {
    const url = `${origin}/-/en/gp/cart/view.html?ref_=nav_cart`
    console.error(`[INFO][get-cart-content] Fetching cart content from ${url}`)

    html = await withPage(async page => {
      await visit(page, url)

      try {
        await page.waitForSelector('#sc-active-cart', { timeout: 10000 })
      } catch (e) {
        throw new Error('[INFO][get-cart-content] Could not find cart container. Ensure you are logged in and the cart is accessible.')
      }

      return await page.content()
    })
  }

  const $ = cheerio.load(html)
  return extractCartPageData($)
}

function extractCartPageData($: cheerio.CheerioAPI): CartContent {
  const $cartContainer = $('#sc-active-cart')

  const emptyCartText = $cartContainer.text()
  if (emptyCartText.includes('Your Amazon Cart is empty')) {
    return {
      isEmpty: true,
      items: [],
    }
  }

  const items: CartItem[] = []
  $cartContainer.find('[data-asin]').each((_index, element) => {
    const $item = $(element)

    const titleElement = $item.find('a.sc-product-title').first()
    const title = titleElement.find('.a-truncate-full').text().trim()
    const price = $item.find('.apex-price-to-pay-value .a-offscreen').text().trim()
    const quantityElement = $item.find('[data-a-selector="value"]').text().trim()
    const quantity = parseInt(quantityElement) || 1

    const image = $item.find('.sc-product-image').attr('src')
    const productUrl = $item.find('.sc-product-link').attr('href')
    const asin = $item.attr('data-asin')
    const availability = $item.find('.sc-product-availability').text().trim() || 'Unknown'
    const isSelected = $item.find('input[type="checkbox"]').is(':checked')

    console.error(`[INFO][get-cart-content] Extracted ASIN: ${asin}, Price: ${price}, Quantity: ${quantity}, item: ${title}`)
    if (title && price) {
      items.push({
        title,
        price,
        quantity,
        image,
        productUrl,
        asin,
        availability,
        isSelected,
      })
    }
  })

  const subtotal =
    $cartContainer.find('#sc-subtotal-amount-activecart .sc-price').text().trim() ||
    $cartContainer.find('.sc-subtotal .sc-price').text().trim()

  const totalItemsText = $cartContainer.find('#sc-subtotal-label-activecart').text().trim()
  const totalItemsMatch = totalItemsText.match(/\((\d+)\s+item/)
  const totalItems = totalItemsMatch ? parseInt(totalItemsMatch[1]) : items.length

  return {
    isEmpty: false,
    items,
    subtotal,
    totalItems,
  }
}

export async function addToCart(asin: string, origin: string): Promise<{ success: boolean; message: string }> {
  if (!asin || asin.length !== 10) {
    throw new Error('Invalid ASIN provided. ASIN should be a 10-character string.')
  }
  const url = `${origin}/-/en/gp/product/${asin}`
  console.error(`[INFO][add-to-cart] Adding product ${asin} to cart from ${url}`)

  return withPage(async page => {
  {
    await visit(page, url)

    await page.waitForSelector('body', { timeout: 10000 })

    try {
      const xpath = "//div[contains(@class, 'accordion-caption')]//span[contains(text(), 'One-time purchase')]"
      const element = await page.waitForSelector(`::-p-xpath(${xpath})`, { timeout: 2000 })
      if (element) {
        console.error(`[INFO][add-to-cart] The item is a subscribe and save product, clicking the one-time purchase option`)
        element.click()
        await new Promise(resolve => setTimeout(resolve, 2000))
      } else {
        console.error('[INFO][add-to-cart] No subscribe and save option found, proceeding to add to cart')
      }
    } catch (error) {
      console.error(`[INFO][add-to-cart] Error checking for subscribe and save option: ${error}`)
    }

    try {
      await page.waitForSelector('#add-to-cart-button', { timeout: 10000 })
      await page.click('#add-to-cart-button')
      console.error('[INFO][add-to-cart] Clicked add to cart button')
    } catch (error) {
      throw new Error(`Could not find or click the add to cart button: ${error}`)
    }

    try {
      await page.waitForSelector('#productTitle', { timeout: 1000 })
      await page.click('#productTitle', { delay: 100 })
      await page.click('#attachSiNoCoverage', { delay: 300 })
    } catch (error) {
      console.error(`[WARNING][add-to-cart] Failed to click insurance option (it may not have been presented):`, error)
    }

    try {
      await page.waitForSelector('#sw-atc-confirmation', { timeout: 15000 })

      const confirmationText = await page.$eval('#sw-atc-confirmation', el => el.textContent || '')

      if (!confirmationText.includes('Added to cart') && !confirmationText.includes('Added to basket')) {
        throw new Error(`Unexpected confirmation message: ${confirmationText}`)
      }

      console.error('[INFO][add-to-cart] Successfully added product to cart')
      return {
        success: true,
        message: `Product ${asin} successfully added to cart`,
      }
    } catch (error) {
      throw new Error(`Could not verify that the product was added to cart: ${error}`)
    }
  }
  })
}

export async function clearCart(origin: string) {
  const url = `${origin}/-/en/gp/cart/view.html`
  console.error(`[INFO][clear-cart] Clearing cart at ${url}`)

  return withPage(async page => {
  try {
    await visit(page, url)

    await page.waitForSelector('#sc-active-cart, .sc-cart-item, .sc-empty-cart-banner', { timeout: 10000 })

    const deleteButtons = await page.$$('span[data-action="delete-active"]')

    if (deleteButtons.length === 0) {
      console.error('[INFO][clear-cart] No items found in cart to remove')
      return {
        success: true,
        message: 'No items found in cart to remove',
        itemsRemoved: 0,
      }
    }

    console.error(`[INFO][clear-cart] Found ${deleteButtons.length} items to remove`)

    let itemsRemoved = 0

    for (let i = 0; i < deleteButtons.length; i++) {
      try {
        const currentDeleteButtons = await page.$$('span[data-action="delete-active"]')

        if (currentDeleteButtons.length === 0) {
          console.error('[INFO][clear-cart] No more items to delete')
          break
        }

        await currentDeleteButtons[0].click()
        itemsRemoved++

        console.error(`[INFO][clear-cart] Removed item ${itemsRemoved}`)

        if (i < deleteButtons.length - 1) {
          await new Promise(resolve => setTimeout(resolve, 800))
        }
      } catch (error) {
        console.error(`[WARNING][clear-cart] Failed to remove item ${i + 1}:`, error)
      }
    }

    console.error(`[INFO][clear-cart] Successfully removed ${itemsRemoved} items from cart`)

    return {
      success: true,
      message: `Successfully cleared cart. Removed ${itemsRemoved} items.`,
      itemsRemoved,
    }
  } catch (error: any) {
    if (error instanceof ToolError) throw error
    console.error('[ERROR][clear-cart] Error clearing cart:', error)
    throw new Error(`Failed to clear cart: ${error.message}`)
  }
  })
}

export async function removeFromCart(asin: string, origin: string): Promise<{ success: boolean; message: string; itemsRemoved: number }> {
  if (!asin || asin.length !== 10) {
    throw new Error('Invalid ASIN provided. ASIN should be a 10-character string.')
  }
  const url = `${origin}/-/en/gp/cart/view.html`
  console.error(`[INFO][remove-from-cart] Removing product ${asin} from cart at ${url}`)

  return withPage(async page => {
  try {
    await visit(page, url)

    await page.waitForSelector('#sc-active-cart, .sc-cart-item, .sc-empty-cart-banner', { timeout: 10000 })

    const rowSelector = `#sc-active-cart [data-asin="${asin}"]`
    const row = await page.$(rowSelector)
    if (!row) {
      console.error(`[INFO][remove-from-cart] ASIN ${asin} not found in active cart`)
      return {
        success: false,
        message: `Item with ASIN ${asin} was not found in the active cart. Nothing removed.`,
        itemsRemoved: 0,
      }
    }

    const deleteButton = await row.$('span[data-action="delete-active"]')
    if (!deleteButton) {
      console.error(`[WARNING][remove-from-cart] Found ASIN ${asin} but no delete button in its row`)
      return {
        success: false,
        message: `Found ASIN ${asin} in cart but could not locate its delete button (Amazon DOM may have changed).`,
        itemsRemoved: 0,
      }
    }

    await deleteButton.click()
    console.error(`[INFO][remove-from-cart] Clicked delete for ASIN ${asin}`)

    await new Promise(resolve => setTimeout(resolve, 1500))
    await page.reload({ waitUntil: 'networkidle2', timeout: 30000 })
    const stillThere = await page.$(rowSelector)
    if (stillThere) {
      return {
        success: false,
        message: `Clicked delete for ASIN ${asin} but it still appears in the cart.`,
        itemsRemoved: 0,
      }
    }

    console.error(`[INFO][remove-from-cart] Successfully removed ASIN ${asin}`)
    return {
      success: true,
      message: `Successfully removed item ${asin} from cart.`,
      itemsRemoved: 1,
    }
  } catch (error: any) {
    if (error instanceof ToolError) throw error
    console.error('[ERROR][remove-from-cart] Error removing item:', error)
    throw new Error(`Failed to remove item from cart: ${error.message}`)
  }
  })
}