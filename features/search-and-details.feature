Feature: Search products and read product details on amazon.co.uk

  Background:
    Given a config file with domain "amazon.co.uk"

  Scenario: Search returns products
    Given Amazon has search results for "usb c cable"
    When a client calls "search-products" with search term "usb c cable"
    Then at most 20 products are returned
    And every product has an ASIN, a title and a link
    And prices are given as an amount and the currency "GBP"

  Scenario: Pages are opened on the configured marketplace
    Given the server is not pointed at the stand-in
    When a client lists the server's tools
    Then the server log says pages are opened on "https://www.amazon.co.uk"

  Scenario: Product links go to the configured marketplace
    Given Amazon has search results for "kettle"
    When a client calls "search-products" with search term "kettle"
    Then every product link in the result starts with "https://www.amazon.co.uk/dp/"

  Scenario: Sponsored results are marked
    Given Amazon's results for "usb c cable" include a sponsored product
    When a client calls "search-products" with search term "usb c cable"
    Then that product is marked as sponsored

  Scenario: No results
    Given Amazon has no results for "zzzzqqqq"
    When a client calls "search-products" with search term "zzzzqqqq"
    Then the result says no products were found
    And the call is not an error

  Scenario: Product details
    Given Amazon sells product "B0TESTAAA1" titled "Test Kettle" at "£24.99"
    When a client calls "get-product-details" with ASIN "B0TESTAAA1"
    Then the title is "Test Kettle"
    And the price is 24.99 GBP

  Scenario: Product with no price
    Given product "B0TESTAAA2" is currently unavailable
    When a client calls "get-product-details" with ASIN "B0TESTAAA2"
    Then the product is reported as unavailable
    And no price is given

  Scenario: Product that does not exist
    Given Amazon has no product "B0NOTREAL0"
    When a client calls "get-product-details" with ASIN "B0NOTREAL0"
    Then the call fails with error code "not-found"

  Scenario Outline: Invalid ASINs are refused before any request
    When a client calls "<tool>" with ASIN "<asin>"
    Then the call fails with error code "invalid-asin"
    And no request is made to Amazon

    Examples:
      | tool                | asin             |
      | get-product-details | b0testaaa1       |
      | get-product-details | B0TEST           |
      | add-to-cart         | B0TESTAAA1X      |
      | add-to-cart         | B0-TEST_A!       |
      | remove-from-cart    | "] , [data-asin" |

  Scenario: A page layout the extractor does not recognise
    Given Amazon's product page for "B0TESTAAA1" has no recognisable title
    When a client calls "get-product-details" with ASIN "B0TESTAAA1"
    Then the call fails with error code "page-changed"
    And the message names the page and the missing field
