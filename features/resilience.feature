Feature: Fail clearly, retry only what is safe to retry

  Background:
    Given a config file with domain "amazon.co.uk"
    And the profile is signed in

  Scenario: Robot check
    Given Amazon answers with a robot-check page
    When a client calls "search-products" with search term "kettle"
    Then the call fails with error code "robot-check"
    And the message tells the user to open Amazon in the login window and complete the check
    And the server clicks and types nothing on that page
    And the call is not retried

  Scenario: A transient failure on a read is retried
    Given Amazon fails the first request with a server error and then recovers
    When a client calls "search-products" with search term "kettle"
    Then products are returned
    And 2 requests were made with a pause between them

  Scenario: Reads give up after three attempts
    Given Amazon fails every request with a server error
    When a client calls "get-cart-content"
    Then the call fails with error code "amazon-unavailable"
    And 3 requests were made

  Scenario: A click that changes the basket is never repeated blindly
    Given Amazon times out after the add-to-basket click for "B0TESTAAA1"
    When a client calls "add-to-cart" with ASIN "B0TESTAAA1"
    Then the add-to-basket click happened once
    And the outcome is decided by reading the basket

  Scenario: A selector fallback is used
    Given Amazon's product page uses the alternative add-to-basket button
    When a client calls "add-to-cart" with ASIN "B0TESTAAA1"
    Then the basket holds 1 of "B0TESTAAA1"
    And the server log names the fallback selector that matched

  Scenario: No selector matches
    Given Amazon's product page has no add-to-basket button the server knows
    When a client calls "add-to-cart" with ASIN "B0TESTAAA1"
    Then the call fails with error code "page-changed"
    And the basket is unchanged

  Scenario: Failures are MCP errors
    Given Amazon fails every request with a server error
    When a client calls "get-cart-content"
    Then the tool result is flagged as an error

  Scenario: The server waits for pages, not for the clock
    Given Amazon's basket page takes 3 seconds to show its items
    When a client calls "get-cart-content"
    Then the basket items are returned

  Scenario: The server builds and starts on Windows
    Given a checkout in a folder whose path contains a space
    When the project is built and the server is started
    Then a client can list the server's tools
