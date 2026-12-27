Feature: The Amazon session lives in a browser profile the user signs in to
  No password or cookie file ever passes through the server.

  Scenario: Login opens a visible window and waits for the user
    Given the profile has never been signed in
    When the user runs the login command
    Then a visible browser window opens on the sign-in page of the configured marketplace
    And the command types nothing into the page
    And the command finishes once the page shows a signed-in account

  Scenario: Login reads no credentials
    Given the environment has AMAZON_EMAIL and AMAZON_PASSWORD set
    When the user runs the login command
    Then the command does not read either variable

  Scenario: The server reuses the signed-in profile
    Given the profile is signed in
    When a client calls "get-cart-content"
    Then the basket is returned without a sign-in page being shown

  Scenario: Nothing session-related is written into the repository
    Given the profile is signed in
    When a client calls "get-cart-content"
    Then no file is created or changed inside the repository folder

  Scenario: Expired session
    Given the profile's session has expired
    When a client calls "get-cart-content"
    Then the call fails with error code "signed-out"
    And the message tells the user to run the login command
    And the message says the server could not get the account shown in a window of its own
    And the server types nothing into the sign-in page

  Scenario: A session Amazon wants shown in a window again is renewed without the account holder
    Given the profile is signed in
    And Amazon asks a browser with no window to sign in until a window has shown the account
    When a client calls "get-cart-content"
    Then the basket is returned after the server looked in a window of its own
    And the server types nothing into the sign-in page

  Scenario: A page refused after a window showed the account is not blamed on the session
    Given the profile is signed in
    And Amazon asks a browser with no window to sign in whatever a window has shown
    When a client calls "get-cart-content"
    Then the call fails with error code "signed-out"
    And the message says the login command is not needed

  Scenario: The profile is free for the login window as soon as the session has expired
    Given the profile's session has expired
    When a client calls "get-cart-content"
    Then the call fails with error code "signed-out"
    And no browser process is running

  Scenario: Search works without a session
    Given the profile has never been signed in
    When a client calls "search-products" with search term "kettle"
    Then products are returned

  Scenario: One browser serves many calls
    Given the profile is signed in
    When a client calls "search-products" three times in a row
    Then exactly one browser process was started

  Scenario: Calls do not overlap
    Given the profile is signed in
    When a client calls "add-to-cart" and "get-cart-content" at the same moment
    Then the second call starts only after the first has finished

  Scenario: The browser closes when idle
    Given the server has been idle for longer than the idle timeout
    Then no browser process is running
    And the next call starts one again

  Scenario: Login waits in line for a server that has just been used
    Given the server has just made a call
    When the user runs the login command
    Then a visible browser window opens on the sign-in page of the configured marketplace

  Scenario: Login gives up on a server that never lets go of the profile
    Given the server keeps its browser open on the profile
    When the user runs the login command
    Then the command fails with a message to close the session that is using the tools

  Scenario: The browser runs as itself
    When the server starts a browser
    Then it is not started with "--no-sandbox" or "--disable-web-security"
    And its user agent is the installed browser's own
    And its user agent ends with "Agent/mcp-server-amazon"

  Scenario: A sign-in made in the login window is still there for the headless server
    Given the user has signed in through the login window
    When a client calls "get-cart-content"
    Then the basket is returned without a sign-in page being shown

  Scenario: A sign-in cookie with no expiry date does not outlast the login window
    Given Amazon's sign-in cookie has no expiry date
    And the user has signed in through the login window
    When a client calls "get-cart-content"
    Then the call fails with error code "signed-out"
