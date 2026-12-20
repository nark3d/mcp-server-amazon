Feature: The server stops before payment
  The server's browser cannot load or send anything to a checkout address,
  whatever a page asks it to do.

  Background:
    Given a config file with domain "amazon.co.uk"
    And the profile is signed in

  Scenario: A button that places an order goes nowhere
    Given the add to basket button for "B0TESTAAA8" places an order instead
    When a client calls "add-to-cart" with ASIN "B0TESTAAA8"
    Then the stand-in's place-order endpoint is never requested
    And the call fails with error code "not-verified"

  Scenario: A page that sends the browser to the payment step goes nowhere
    Given the product page for "B0TESTAAA9" redirects to the payment step
    When a client calls "get-product-details" with ASIN "B0TESTAAA9"
    Then no checkout address is requested
