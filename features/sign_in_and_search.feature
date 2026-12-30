Feature: Sign in and restaurant search

  @TC01 @smoke
  Scenario: Sign in with a valid OTP
    Given I am on the sign in screen
    When I sign in with OTP "1234"
    Then I see the restaurant list

  @TC02
  Scenario: Wrong OTP is refused
    Given I am on the sign in screen
    When I sign in with OTP "0000"
    Then I see the alert "That OTP is wrong or expired"

  @TC03
  Scenario: Restaurant outside the delivery area cannot be ordered from
    Given I am signed in
    Then the restaurant "Lakeside Grill" cannot be opened
