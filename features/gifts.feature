Feature: Mark a basket item as a gift
  The tick is checked by reading the basket before and after, like every other change.

  Scenario: The gift tool is off unless the config turns it on
    Given a config file with domain "amazon.co.uk" and no other settings
    When a client lists the server's tools
    Then no tool named "mark-as-gift" is listed

  Scenario: The gift tool is there when the config turns it on
    Given a config file with "basket.allowGiftOptions" set to true
    When a client lists the server's tools
    Then the tool "mark-as-gift" is listed

  Scenario: Tick "This will be a gift"
    Given a config file with "basket.allowGiftOptions" set to true
    And the profile is signed in
    And the basket holds only "B0TESTAAA1"
    When a client calls "mark-as-gift" for "B0TESTAAA1" with gift true
    Then the stand-in holds "B0TESTAAA1" as a gift
    And the reply says where the gift tick can be seen

  Scenario: Untick "This will be a gift"
    Given a config file with "basket.allowGiftOptions" set to true
    And the profile is signed in
    And the basket holds only "B0TESTAAA1"
    And "B0TESTAAA1" is already marked as a gift
    When a client calls "mark-as-gift" for "B0TESTAAA1" with gift false
    Then the stand-in does not hold "B0TESTAAA1" as a gift

  Scenario: Nothing is clicked when the item is already as asked
    Given a config file with "basket.allowGiftOptions" set to true
    And the profile is signed in
    And the basket holds only "B0TESTAAA1"
    And "B0TESTAAA1" is already marked as a gift
    When a client calls "mark-as-gift" for "B0TESTAAA1" with gift true
    Then the gift box was never clicked
    And the stand-in holds "B0TESTAAA1" as a gift

  Scenario: Amazon ignores the tick
    Given a config file with "basket.allowGiftOptions" set to true
    And the profile is signed in
    And the basket holds only "B0TESTAAA1"
    And Amazon ignores the gift tick
    When a client calls "mark-as-gift" for "B0TESTAAA1" with gift true
    Then the call fails with error code "not-verified"

  Scenario: An item that is not in the basket
    Given a config file with "basket.allowGiftOptions" set to true
    And the profile is signed in
    And the basket holds only "B0TESTAAA3"
    When a client calls "mark-as-gift" for "B0TESTAAA1" with gift true
    Then the call fails with error code "not-in-basket"

  Scenario: An item Amazon will not send as a gift
    Given a config file with "basket.allowGiftOptions" set to true
    And the profile is signed in
    And the basket holds only "B0TESTAAA1"
    And "B0TESTAAA1" has no gift box
    When a client calls "mark-as-gift" for "B0TESTAAA1" with gift true
    Then the call fails with error code "no-gift-option"

  Scenario: Marking a gift never touches checkout
    Given a config file with "basket.allowGiftOptions" set to true
    And the profile is signed in
    And the basket holds only "B0TESTAAA1"
    When a client calls "mark-as-gift" for "B0TESTAAA1" with gift true
    Then no checkout address is requested
