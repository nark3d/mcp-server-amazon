Feature: Tools are registered from the config file
  Dangerous tools exist only when the config file turns them on,
  so a model cannot call what is not there.

  Scenario: Default config registers the safe tools only
    Given a config file with domain "amazon.co.uk" and no other settings
    When a client lists the server's tools
    Then the tools are exactly:
      | search-products     |
      | get-product-details |
      | get-cart-content    |
      | add-to-cart         |
      | remove-from-cart    |
      | get-orders-history  |

  Scenario: Ordering is off, so there is no purchase tool
    Given a config file with ordering disabled
    When a client lists the server's tools
    Then no tool named "perform-purchase" is listed
    And calling "perform-purchase" fails with an unknown-tool error

  Scenario: Ordering switched on before a checkout exists
    Given a config file with ordering enabled
    When a client lists the server's tools
    Then no tool named "perform-purchase" is listed
    And the server log says ordering is enabled in config but not built

  Scenario Outline: Opt-in tools follow their switch
    Given a config file with "<setting>" set to <value>
    When a client lists the server's tools
    Then the tool "<tool>" is <listed>

    Examples:
      | setting           | value | tool               | listed     |
      | basket.allowClear | true  | clear-cart         | listed     |
      | basket.allowClear | false | clear-cart         | not listed |
      | orders.enabled    | true  | get-orders-history | listed     |
      | orders.enabled    | false | get-orders-history | not listed |

  Scenario: No config file
    Given there is no config file
    When a client calls "search-products" with search term "kettle"
    Then the call fails with an error naming the config file path to create
    And no request is made to Amazon

  Scenario Outline: Invalid config is refused
    Given a config file containing <problem>
    When a client calls "get-cart-content"
    Then the call fails with an error naming the invalid setting
    And no request is made to Amazon

    Examples:
      | problem                          |
      | no domain                        |
      | domain "example.com"             |
      | an unknown key "ordering.enable" |
      | ordering.enabled set to "yes"    |

  Scenario: Requests go to the configured marketplace
    Given a config file with domain "amazon.co.uk"
    When a client calls "search-products" with search term "kettle"
    Then every page request goes to "www.amazon.co.uk"
    And every product link in the result starts with "https://www.amazon.co.uk/dp/"
