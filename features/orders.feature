Feature: Order history without personal data by default

  Background:
    Given a config file with domain "amazon.co.uk"
    And the profile is signed in
    And the account has an order "000-0000000-0000001" delivered to "Test Person, 1 Test Street"

  Scenario: Orders are returned without delivery details
    When a client calls "get-orders-history"
    Then the order "000-0000000-0000001" is returned with its date, total, status and items
    And the reply contains neither "Test Person" nor "1 Test Street"

  Scenario: Delivery details when the switch is on
    Given a config file with "orders.includeDeliveryAddress" set to true
    When a client calls "get-orders-history"
    Then the order's delivery name is "Test Person"

  Scenario: No orders
    Given the account has no orders
    When a client calls "get-orders-history"
    Then the result says no orders were found
    And the call is not an error

  Scenario: Diagnostics are off by default
    When a client calls "get-orders-history"
    Then no page content is written to disk

  Scenario: Diagnostics never land in the repository
    Given a config file with "diagnostics.savePages" set to true
    When a client calls "get-orders-history"
    Then the saved page is in the diagnostics folder beside the config file
    And no file is created or changed inside the repository folder
