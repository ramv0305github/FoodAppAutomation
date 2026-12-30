Feature: Payment, tracking and cancellation

  Background:
    Given I am signed in
    And I have a cart ready for payment

  @TC09 @smoke
  Scenario: Successful payment places an order
    When I pay
    Then the order status is "Placed"
    And the order number is 1

  @TC10
  Scenario: Failed payment places no order
    When I make the payment fail
    And I pay
    Then I see the alert "No order was placed"

  @TC11
  Scenario: Tapping pay twice creates one order
    When I tap pay twice
    Then the order status is "Placed"
    And the order number is 1

  @TC12 @smoke
  Scenario: Customer sees each status in order
    When I pay
    Then the order moves through "Placed, Accepted, Preparing, Picked up, Delivered"

  @TC13
  Scenario: Cancellation is refused once preparation starts
    When I pay
    And the order reaches "Preparing"
    Then cancellation is not possible

  @TC13
  Scenario: Order can be cancelled before preparation
    When I pay
    And I cancel the order
    Then the order status is "Cancelled"
