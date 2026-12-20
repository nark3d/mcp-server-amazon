import * as cheerio from 'cheerio'
import fs from 'fs'
import { USE_MOCKS } from './config.js'
import { withPage } from './browser/shared-session.js'
import { visit } from './browser/visit.js'

const __dirname = new URL('.', import.meta.url).pathname

interface ProductDetails {
  data: {
    asin: string
    title: string
    price: string
    canUseSubscribeAndSave: boolean
    description: {
      overview?: string
      features?: string
      facts?: string
      brandSnapshot?: string
    }
    reviews: {
      averageRating?: string
      reviewsCount?: string
    }
    mainImageUrl?: string
  }
  mainImageBase64?: string
}

export async function getProductDetails(asin: string, origin: string): Promise<ProductDetails> {
  if (!asin || asin.length !== 10) {
    throw new Error('Invalid ASIN provided. ASIN should be a 10-character string.')
  }

  let html: string
  if (USE_MOCKS) {
    console.error('[INFO][get-product-details] Fetching product details from mocks')
    const mockPath = `${__dirname}/../mocks/getProductDetails.html`
    html = fs.readFileSync(mockPath, 'utf-8')
  } else {
    const url = `${origin}/-/en/gp/product/${asin}`
    console.error(`[INFO][get-product-details] Fetching product details from ${url}`)

    html = await withPage(async page => {
      await visit(page, url)

      try {
        await page.waitForSelector('#productTitle', { timeout: 10000 })
      } catch (e) {
        throw new Error('[INFO][get-product-details] Could not find product title. The product may not exist or be accessible.')
      }

      return await page.content()
    })
  }

  const $ = cheerio.load(html)
  return extractProductDetailsPageData($, asin)
}

async function extractProductDetailsPageData($: cheerio.CheerioAPI, asin: string): Promise<ProductDetails> {
  const title = $('span#productTitle').text().trim()

  let price = ''
  let canUseSubscribeAndSave: ProductDetails['data']['canUseSubscribeAndSave'] = false

  const subscriptionPrice = $('#subscriptionPrice .a-price .a-offscreen').prop('innerText')?.trim()
  if (subscriptionPrice) {
    price = subscriptionPrice
    canUseSubscribeAndSave = true
  } else {
    price = $('.priceToPay').text().trim()
  }

  const description: ProductDetails['data']['description'] = {}

  const overview = $('#productOverview_feature_div').prop('innerText')?.trim()
  if (overview) description.overview = overview

  const features = $('#featurebullets_feature_div').prop('innerText')?.trim()
  if (features) description.features = features

  const facts = $('#productFactsDesktop_feature_div').prop('innerText')?.trim()
  if (facts) description.facts = facts

  const brandSnapshot = $('#brandSnapshot_feature_div').prop('innerText')?.trim()
  if (brandSnapshot) description.brandSnapshot = brandSnapshot

  const reviews: ProductDetails['data']['reviews'] = {}

  const averageRating = $('#averageCustomerReviews span.a-size-small.a-color-base').text().trim()
  if (averageRating) reviews.averageRating = averageRating

  const reviewsCountElement = $('#acrCustomerReviewLink span')
  const reviewsCount = reviewsCountElement.attr('aria-label')
  if (reviewsCount)
    reviews.reviewsCount = reviewsCount
      .replace(/\s+.*$/g, '')
      .replace(/,/g, '')
      .trim()

  const mainImageUrl = $('#main-image-container img.a-dynamic-image').attr('src')
  let mainImageBase64: ProductDetails['mainImageBase64'] = undefined
  if (mainImageUrl) {
    if (USE_MOCKS) {
      console.error('[INFO][get-product-details] Downloading product main image from mocks')
      const mockPath = `${__dirname}/../mocks/getProductDetails_image_base64.txt`
      mainImageBase64 = fs.readFileSync(mockPath, 'utf-8')
    } else {
    }
  }

  console.error(
    `[INFO][get-product-details] Extracted product: ASIN: ${asin}, ${title}, Price: ${price}, Can use subscribe and save: ${canUseSubscribeAndSave}, Reviews: ${reviews.averageRating} (${reviews.reviewsCount} reviews), Main image URL: ${mainImageUrl}`
  )

  return {
    data: {
      asin,
      title,
      price,
      canUseSubscribeAndSave,
      description,
      reviews,
      mainImageUrl,
    },
    mainImageBase64,
  }
}

interface ProductSearchResult {
  asin: string
  title: string
  isSponsored: boolean
  brand?: string
  price?: string
  pricePerUnit?: string
  description?: {
    overview?: string
    features?: string
    facts?: string
    brandSnapshot?: string
  }
  reviews?: {
    averageRating?: string
    reviewCount?: string
  }
  imageUrl?: string
  isPrimeEligible: boolean
  deliveryInfo?: string
  productUrl?: string
}

export async function searchProducts(searchTerm: string, origin: string): Promise<ProductSearchResult[]> {
  if (!searchTerm || searchTerm.trim().length === 0) {
    throw new Error('Search term is required and cannot be empty.')
  }

  let html: string
  if (USE_MOCKS) {
    console.error('[INFO][search-products] Fetching search results from mocks')
    const mockPath = `${__dirname}/../mocks/searchProducts.html`
    html = fs.readFileSync(mockPath, 'utf-8')
  } else {
    const url = `${origin}/s?k=${encodeURIComponent(searchTerm)}`
    console.error(`[INFO][search-products] Searching for products with term "${searchTerm}" from ${url}`)

    html = await withPage(async page => {
      await visit(page, url)

      try {
        await page.waitForSelector('.s-search-results', { timeout: 10000 })
      } catch (e) {
        throw new Error(
          '[INFO][search-products] Could not find search results container. The search may have failed or returned no results.'
        )
      }

      return await page.content()
    })
  }

  const $ = cheerio.load(html)
  return extractSearchResultsPageData($, searchTerm, origin)
}

function extractSearchResultsPageData($: cheerio.CheerioAPI, searchTerm: string, origin: string): ProductSearchResult[] {
  const searchResults: ProductSearchResult[] = []

  const $productItems = $('[role="listitem"]')

  if ($productItems.length === 0) {
    console.error('[INFO][search-products] No search results found')
    return []
  }

  const limitedItems = $productItems.slice(0, 20)

  console.error(`[INFO][search-products] Found ${$productItems.length} products, processing first ${limitedItems.length}`)

  limitedItems.each((index, element) => {
    const $item = $(element)

    try {
      const productData = extractSearchResultSingleProductData($, $item, origin)
      if (productData && productData.asin) {
        searchResults.push(productData)
        console.error(`[INFO][search-products] Extracted product ${index + 1}: ${productData.asin} - ${productData.title}`)
      }
    } catch (error) {
      console.error(`[INFO][search-products] Error extracting product ${index + 1}:`, error)
    }
  })

  console.error(`[INFO][search-products] Successfully extracted ${searchResults.length} products for search term "${searchTerm}"`)
  return searchResults
}

function extractSearchResultSingleProductData($: cheerio.CheerioAPI, $item: cheerio.Cheerio<any>, origin: string): ProductSearchResult | null {
  const asin = $item.attr('data-asin')
  if (!asin) {
    return null
  }

  const titleElement = $item.find('h2[aria-label]')
  const fullTitle = titleElement.attr('aria-label') || ''
  const isSponsored = fullTitle.startsWith('Sponsored Ad – ')
  const title = isSponsored ? fullTitle.replace('Sponsored Ad – ', '') : fullTitle

  const brand = $item.find('h2.a-size-mini span.a-size-base-plus.a-color-base').text().trim() || undefined

  const price = $item.find('span.a-price[data-a-size="xl"] > span.a-offscreen').text().trim() || undefined

  let pricePerUnit: string | undefined
  const pricePerUnitElement = $item.find('span.a-price[data-a-size="b"][data-a-color="secondary"] > span.a-offscreen')
  if (pricePerUnitElement.length > 0) {
    const parentText = pricePerUnitElement.parent().parent().text().trim()
    pricePerUnit = parentText || undefined
  }

  const reviews: ProductSearchResult['reviews'] = {}

  const ratingElement = $item.find('i.a-icon-star-mini span.a-icon-alt')
  const ratingText = ratingElement.text().trim()
  if (ratingText) {
    reviews.averageRating = ratingText
  }

  const reviewCountElement = $item.find('a[aria-label*="ratings"] span.a-size-small')
  const reviewCount = reviewCountElement.text().trim()
  if (reviewCount) {
    reviews.reviewCount = reviewCount
  }

  const imageUrl = $item.find('img.s-image').attr('src') || undefined

  const isPrimeEligible = $item.find('i.a-icon-prime').length > 0

  const deliveryInfo = $item.find('div.udm-primary-delivery-message').text().trim() || undefined

  const productUrl = `${origin}/-/en/gp/product/${asin}`

  return {
    asin,
    title,
    isSponsored,
    brand,
    price,
    pricePerUnit,
    reviews: Object.keys(reviews).length > 0 ? reviews : undefined,
    imageUrl,
    isPrimeEligible,
    deliveryInfo,
    productUrl,
  }
}