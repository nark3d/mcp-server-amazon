Feature: Set and read gift options
  The server goes one step into checkout, to the gift options page, and no further.

  Background:
    Given a config file with "basket.allowGiftOptions" set to true
    And the profile is signed in
    And the basket holds "B0TESTAAA1" and "B0TESTAAA3"

  Scenario: Set a gift message and gift wrap for one item
    When a client sets the gift message "Happy Christmas, with love" with wrap for "B0TESTAAA1"
    Then the stand-in holds the gift message "Happy Christmas, with love" for "B0TESTAAA1"
    And the stand-in holds gift wrap for "B0TESTAAA1"
    And the reply says the message was saved and the wrap costs "£2.99"
    And the reply gives the checkout that holds the message, to pay from

  Scenario: The other item is left alone
    When a client sets the gift message "Happy Christmas, with love" with wrap for "B0TESTAAA1"
    Then the stand-in holds no gift message for "B0TESTAAA3"

  Scenario: Set a message without wrap
    When a client sets the gift message "For you" without wrap for "B0TESTAAA1"
    Then the stand-in holds the gift message "For you" for "B0TESTAAA1"
    And the stand-in holds no gift wrap for "B0TESTAAA1"

  Scenario: An item that cannot be wrapped
    Given Amazon offers no gift wrap for "B0TESTAAA1"
    When a client sets the gift message "For you" with wrap for "B0TESTAAA1"
    Then the stand-in holds the gift message "For you" for "B0TESTAAA1"
    And the reply says wrap is not available for this item

  Scenario: Saving never reaches the payment step
    When a client sets the gift message "For you" with wrap for "B0TESTAAA1"
    Then only the gift options addresses of checkout were requested

  Scenario: Checkout opens on the payment step
    Given checkout opens on the payment step
    When a client sets the gift message "For you" without wrap for "B0TESTAAA1"
    Then the stand-in holds the gift message "For you" for "B0TESTAAA1"
    And only the gift options addresses of checkout were requested

  Scenario: Checkout goes somewhere the server does not know
    Given checkout opens on a page the server does not know
    When a client sets the gift message "For you" without wrap for "B0TESTAAA1"
    Then the call fails with error code "checkout-stop"
    And only the gift options addresses of checkout were requested

  Scenario: Amazon does not keep the message
    Given Amazon does not keep gift options
    When a client sets the gift message "For you" without wrap for "B0TESTAAA1"
    Then the call fails with error code "not-verified"

  Scenario: A second message goes into the same checkout
    When a client sets the gift message "For you" without wrap for "B0TESTAAA1"
    And a client sets the gift message "And for you" without wrap for "B0TESTAAA3"
    Then the stand-in holds the gift message "For you" for "B0TESTAAA1"
    And the stand-in holds the gift message "And for you" for "B0TESTAAA3"
    And checkout was entered 1 time

  Scenario: The checkout has lapsed
    When a client sets the gift message "For you" without wrap for "B0TESTAAA1"
    And the checkout lapses
    And a client sets the gift message "And for you" without wrap for "B0TESTAAA3"
    Then the stand-in holds the gift message "And for you" for "B0TESTAAA3"
    And the reply gives the checkout that holds the message, to pay from
    And checkout was entered 2 times

  Scenario: The basket gained an item after the checkout was started
    When a client sets the gift message "For you" without wrap for "B0TESTAAA1"
    And a client calls "add-to-cart" with ASIN "B0TESTAAA5" and quantity 1
    And a client sets the gift message "A late one" without wrap for "B0TESTAAA5"
    Then the stand-in holds the gift message "A late one" for "B0TESTAAA5"
    And checkout was entered 2 times

  Scenario: Amazon's page objects to the message
    Given Amazon's page objects to the gift message
    When a client sets the gift message "For you" without wrap for "B0TESTAAA1"
    Then the call fails with error code "gift-message-refused"
    And the stand-in holds no gift message for "B0TESTAAA1"

  Scenario: An item that is not in the basket
    When a client sets the gift message "For you" without wrap for "B0TESTAAA5"
    Then the call fails with error code "not-in-basket"
    And no checkout address is requested

  Scenario Outline: A message Amazon would refuse is refused before any request
    When a client sets the gift message "<message>" without wrap for "B0TESTAAA1"
    Then the call fails with error code "invalid-gift-message"
    And no request is made to Amazon

    Examples:
      | message                        |
      |                                |
      | See https://example.com/offer  |
      | a message of 241 characters    |

  Scenario: Read the gift options back
    When a client sets the gift message "For you" with wrap for "B0TESTAAA1"
    And a client calls "get-gift-options"
    Then the reply gives "B0TESTAAA1" the gift message "For you" with wrap chosen
    And the reply says "B0TESTAAA3" is not a gift
    And the reply gives the checkout that holds the message, to pay from
    And checkout was entered 1 time
    And only the gift options addresses of checkout were requested

  Scenario: The gift tools are off unless the config turns them on
    Given a config file with domain "amazon.co.uk" and no other settings
    When a client lists the server's tools
    Then no tool named "set-gift-options" is listed
    And no tool named "get-gift-options" is listed
