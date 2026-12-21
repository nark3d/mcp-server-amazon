Feature: The account holder pays from a window on the checkout that holds the gift options
  Amazon keeps a gift message only in the checkout it was saved in, and another browser cannot open that checkout.
  The server opens it in a window of its own browser, then types and clicks nothing there.

  Background:
    Given a config file with "basket.allowGiftOptions" set to true
    And the profile is signed in
    And the basket holds "B0TESTAAA1" and "B0TESTAAA3"

  Scenario: The window opens on the checkout the message was saved in
    When a client sets the gift message "For you" without wrap for "B0TESTAAA1"
    And a client calls "open-checkout-window"
    Then a visible browser window is on the checkout that holds the message
    And the reply says the account holder pays in the window
    And checkout was entered 1 time
    And the window asks Amazon for that page and nothing else

  Scenario: The other tools wait while the window is open
    When a client sets the gift message "For you" without wrap for "B0TESTAAA1"
    And a client calls "open-checkout-window"
    And a client calls "get-cart-content"
    Then the call fails with error code "checkout-window-open"

  Scenario: No checkout holds gift options yet
    When a client calls "open-checkout-window"
    Then the call fails with error code "no-checkout"
    And no request is made to Amazon

  Scenario: The checkout has lapsed
    When a client sets the gift message "For you" without wrap for "B0TESTAAA1"
    And the checkout lapses
    And a client calls "open-checkout-window"
    Then the call fails with error code "checkout-stop"
    And the tools work again

  Scenario: The window is off unless the config turns gift options on
    Given a config file with domain "amazon.co.uk" and no other settings
    When a client lists the server's tools
    Then no tool named "open-checkout-window" is listed
