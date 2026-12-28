Feature: Fill and read the basket
  Every change is confirmed by reading the basket again, never by a confirmation message.

  Background:
    Given a config file with domain "amazon.co.uk"
    And the profile is signed in

  Scenario: Empty basket
    Given the basket is empty
    When a client calls "get-cart-content"
    Then the basket is reported as empty

  Scenario: Reading the basket
    Given the basket holds:
      | asin       | title       | price  | quantity |
      | B0TESTAAA1 | Test Kettle | £24.99 | 1        |
      | B0TESTAAA3 | Test Mug    | £6.50  | 2        |
    When a client calls "get-cart-content"
    Then both items are returned with their ASIN, title, price and quantity
    And the subtotal is 37.99 GBP

  Scenario: A basket row that cannot be fully read is not dropped
    Given the basket holds an item "B0TESTAAA4" whose price cannot be read
    When a client calls "get-cart-content"
    Then the item "B0TESTAAA4" is returned with its price marked unknown

  Scenario: Add one item
    Given the basket is empty
    When a client calls "add-to-cart" with ASIN "B0TESTAAA1"
    Then the basket holds 1 of "B0TESTAAA1"
    And the reply states the basket quantity is 1

  Scenario Outline: Add with a quantity
    Given the basket holds <before> of "B0TESTAAA3"
    When a client calls "add-to-cart" with ASIN "B0TESTAAA3" and quantity <add>
    Then the basket holds <after> of "B0TESTAAA3"
    And the reply states the basket quantity is <after>

    Examples:
      | before | add | after |
      | 0      | 2   | 2     |
      | 1      | 3   | 4     |

  Scenario Outline: Quantity out of range is refused
    When a client calls "add-to-cart" with ASIN "B0TESTAAA1" and quantity <quantity>
    Then the call fails with error code "invalid-quantity"
    And no request is made to Amazon

    Examples:
      | quantity |
      | 0        |
      | -1       |
      | 11       |
      | 1.5      |

  Scenario: Amazon shows a confirmation but the basket did not change
    Given Amazon shows "Added to basket" for "B0TESTAAA1" without adding it
    When a client calls "add-to-cart" with ASIN "B0TESTAAA1"
    Then the call fails with error code "not-verified"
    And the reply does not say the item was added

  Scenario: Amazon limits the quantity
    Given Amazon allows at most 2 of "B0TESTAAA3" per order
    When a client calls "add-to-cart" with ASIN "B0TESTAAA3" and quantity 5
    Then the reply states the basket quantity is 2
    And the reply says fewer were added than asked for

  Scenario: Subscribe-and-save product is added as a one-time purchase
    Given product "B0TESTAAA5" offers subscribe and save
    When a client calls "add-to-cart" with ASIN "B0TESTAAA5"
    Then the basket holds 1 of "B0TESTAAA5" as a one-time purchase

  Scenario: Added cover is declined
    Given product "B0TESTAAA6" offers a protection plan after adding
    When a client calls "add-to-cart" with ASIN "B0TESTAAA6"
    Then the basket holds only "B0TESTAAA6"

  Scenario: Cover offered in a panel that was in the page all along is declined
    Given product "B0TESTAAA8" keeps several hidden protection plan panels and opens one after adding
    When a client calls "add-to-cart" with ASIN "B0TESTAAA8"
    Then the basket holds only "B0TESTAAA8"

  Scenario: Product that cannot be added
    Given product "B0TESTAAA2" is currently unavailable
    When a client calls "add-to-cart" with ASIN "B0TESTAAA2"
    Then the call fails with error code "unavailable"
    And the basket is unchanged

  Scenario: Remove one item
    Given the basket holds "B0TESTAAA1" and "B0TESTAAA3"
    When a client calls "remove-from-cart" with ASIN "B0TESTAAA1"
    Then the basket holds only "B0TESTAAA3"

  Scenario: Remove an item that is not in the basket
    Given the basket holds only "B0TESTAAA3"
    When a client calls "remove-from-cart" with ASIN "B0TESTAAA1"
    Then the call fails with error code "not-in-basket"
    And the basket is unchanged

  Scenario: Clear the basket when the switch is on
    Given a config file with "basket.allowClear" set to true
    And the basket holds "B0TESTAAA1" and "B0TESTAAA3"
    When a client calls "clear-cart"
    Then the basket is reported as empty
    And the reply lists the 2 items that were removed

  Scenario: Saved-for-later items are never touched
    Given a config file with "basket.allowClear" set to true
    And "B0TESTAAA7" is saved for later
    When a client calls "clear-cart"
    Then "B0TESTAAA7" is still saved for later

  Scenario: The server never proceeds to checkout
    When a client has called every registered tool
    Then no checkout page was requested
