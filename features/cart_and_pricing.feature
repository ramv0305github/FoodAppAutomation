Feature: Cart and pricing

  Background:
    Given I am signed in

  @TC04
  Scenario: Adding from a second restaurant asks to replace the cart
    When I add 1 "Paneer rice bowl" from "Spice Route"
    And I add 1 "Sprout salad" from "Green Bowl"
    Then I see the alert "Replace it?"

  @TC05 @smoke
  Scenario: Total includes the delivery fee
    When I add 2 "Paneer rice bowl" from "Spice Route"
    And I open the cart
    Then the total is "₹540"

  @TC06
  Scenario: Coupon discount is capped at 100 rupees
    When I add 4 "Paneer rice bowl" from "Spice Route"
    And I open the cart
    And I apply the coupon "SAVE20"
    Then the total is "₹940"

  @TC07
  Scenario Outline: Minimum order rule
    When I add 1 "<dish>" from "<restaurant>"
    And I open the cart
    Then payment is <state>

    Examples:
      | dish         | restaurant  | state   |
      | Sprout salad | Green Bowl  | allowed |
      | Butter naan  | Spice Route | blocked |

  @TC08
  Scenario: Unknown coupon is refused
    When I add 1 "Paneer rice bowl" from "Spice Route"
    And I open the cart
    And I apply the coupon "FAKE50"
    Then I see the coupon message "That coupon is not valid."
    And the total is "₹290"

  @TC14
  Scenario: Sold out item cannot be added
    When I open the restaurant "Spice Route"
    Then the dish "Veg biryani" is sold out
