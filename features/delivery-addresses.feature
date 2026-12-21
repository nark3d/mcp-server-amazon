Feature: Choose the saved address each item is delivered to
  Amazon's checkout can send each item of one order to a different address from the account's address book.
  The server chooses among the addresses already saved there and types none.

  Background:
    Given a config file that allows gift options and delivery addresses
    And the profile is signed in
    And the basket holds "B0TESTAAA1" and "B0TESTAAA3"
    And the address book holds "Sam Sender, 1 Home Lane, Hometown, HT1 1AA" and "Robin Receiver, 2 Away Road, Awaytown, AW2 2BB"

  Scenario: Read where each item is going
    When a client calls "get-delivery-addresses"
    Then the reply sends "B0TESTAAA1" to "Sam Sender, 1 Home Lane, Hometown, HT1 1AA"
    And the reply lists the saved address "Robin Receiver, 2 Away Road, Awaytown, AW2 2BB"
    And only the delivery address pages of checkout were requested

  Scenario: Send one item to another saved address
    When a client sets the delivery address "robin receiver AW2 2BB" for "B0TESTAAA1"
    Then the stand-in delivers "B0TESTAAA1" to "Robin Receiver, 2 Away Road, Awaytown, AW2 2BB"
    And the stand-in delivers "B0TESTAAA3" to "Sam Sender, 1 Home Lane, Hometown, HT1 1AA"
    And the reply says the item now goes to "Robin Receiver, 2 Away Road, Awaytown, AW2 2BB"
    And only the delivery address pages of checkout were requested

  Scenario: The gift message stays when the address changes
    When a client sets the gift message "For you" without wrap for "B0TESTAAA1"
    And a client sets the delivery address "Robin Receiver" for "B0TESTAAA1"
    Then the stand-in holds the gift message "For you" for "B0TESTAAA1"
    And the stand-in delivers "B0TESTAAA1" to "Robin Receiver, 2 Away Road, Awaytown, AW2 2BB"
    And checkout was entered 1 time

  Scenario: An address that is not in the address book
    When a client sets the delivery address "Nobody Known" for "B0TESTAAA1"
    Then the call fails with error code "address-not-found"
    And the stand-in delivers "B0TESTAAA1" to "Sam Sender, 1 Home Lane, Hometown, HT1 1AA"

  Scenario: Words that fit more than one saved address
    When a client sets the delivery address "town" for "B0TESTAAA1"
    Then the call fails with error code "address-not-found"

  Scenario: Amazon does not keep the address
    Given Amazon does not keep delivery addresses
    When a client sets the delivery address "Robin Receiver" for "B0TESTAAA1"
    Then the call fails with error code "not-verified"

  Scenario: An item that is not in the basket
    When a client sets the delivery address "Robin Receiver" for "B0TESTAAA5"
    Then the call fails with error code "not-in-basket"
    And no checkout address is requested

  Scenario: The address tools are off unless the config turns them on
    Given a config file with domain "amazon.co.uk" and no other settings
    When a client lists the server's tools
    Then no tool named "set-delivery-address" is listed
    And no tool named "get-delivery-addresses" is listed
