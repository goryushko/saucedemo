# SauceDemo UI Test Plan

## Overview

- **Application:** https://www.saucedemo.com/
- **Framework target:** Playwright Test with TypeScript
- **Seed:** `tests/seed.spec.ts`
- **Authentication data:** `standard_user` / `secret_sauce`
- **Live exploration:** All 10 scenarios below were exercised against the live application using Playwright Test MCP. No scenarios remain unverified.

Each scenario is designed to start independently. For authenticated scenarios, begin with a fresh browser context, sign in, and prepare only the data stated in that scenario. Do not rely on cart or checkout state from another scenario.

## Assignment Coverage

| ID   | Scenario                                            | Type     | Priority | Assignment requirement |
| ---- | --------------------------------------------------- | -------- | -------- | ---------------------- |
| TC01 | Successful login                                    | Positive | P1       | Login                  |
| TC02 | Catalog product names, prices, and images           | Positive | P1       | Catalog                |
| TC03 | Sort products by price ascending                    | Positive | P1       | Sorting                |
| TC04 | Add a product to cart                               | Positive | P1       | Cart                   |
| TC05 | Remove a product from cart                          | Positive | P2       | Cart                   |
| TC06 | Verify checkout order summary and totals            | Positive | P1       | Checkout               |
| TC07 | Complete purchase                                   | Positive | P1       | Checkout               |
| TC08 | Login with invalid password                         | Negative | P1       | Login                  |
| TC09 | Login with empty credentials                        | Boundary | P1       | Login                  |
| TC10 | Continue checkout with missing customer information | Negative | P1       | Checkout               |

## Test Cases

### TC01 — Successful login

- **Type:** Positive
- **Priority:** P1
- **Preconditions:** Open the login page in a fresh browser context; no user is authenticated.
- **Test data:** Username `standard_user`; password `secret_sauce`.
- **Steps and expected results:**
  1. Enter the test username and password in the Username and Password fields.
     - Both fields contain the supplied values.
  2. Select **Login**.
     - Navigation completes at `/inventory.html`.
     - The page displays the **Products** heading and inventory.
- **Recommended assertions:** Use accessible textbox and button roles; assert the URL ends in `/inventory.html` and the Products heading is visible.

### TC02 — Catalog product names, prices, and images

- **Type:** Positive
- **Priority:** P1
- **Preconditions:** Start in a fresh browser context at the login page with no authenticated user and an empty cart.
- **Test data:** `standard_user` / `secret_sauce`.
- **Steps and expected results:**
  1. Sign in and inspect the product cards on the inventory page.
     - Six product cards are displayed, each with a product name, price, and product image.
     - The product data is:

       | Product                           |  Price |
       | --------------------------------- | -----: |
       | Sauce Labs Backpack               | $29.99 |
       | Sauce Labs Bike Light             |  $9.99 |
       | Sauce Labs Bolt T-Shirt           | $15.99 |
       | Sauce Labs Fleece Jacket          | $49.99 |
       | Sauce Labs Onesie                 |  $7.99 |
       | Test.allTheThings() T-Shirt (Red) | $15.99 |

     - Each product image has accessible alternative text matching its product name and is fully loaded: `complete` is true and both `naturalWidth` and `naturalHeight` are greater than zero.
- **Recommended assertions:** Assert the six product cards and preserve the names/prices above. For each image, wait for the image to load and verify `complete === true`, `naturalWidth > 0`, and `naturalHeight > 0`; also verify the image alternative text matches its product name. A visible image or image element in the DOM alone is not sufficient.

### TC03 — Sort products by price ascending

- **Type:** Positive
- **Priority:** P1
- **Preconditions:** Fresh browser context, login page, unauthenticated user, and empty cart.
- **Test data:** `standard_user` / `secret_sauce`; sort option **Price (low to high)**.
- **Steps and expected results:**
  1. Sign in and locate the **Sort products** control.
     - The inventory page and sort control are visible.
  2. Select **Price (low to high)**.
     - The selected option changes to **Price (low to high)**.
     - Product prices are numerically nondecreasing: $7.99, $9.99, $15.99, $15.99, $29.99, $49.99.
     - The product count remains six, and the set of product identities is unchanged from before sorting.
- **Recommended assertions:** Select the option using the observed `[data-test="product-sort-container"]` control and assert its selected value. Parse displayed prices as integer cents and assert each price is greater than or equal to the preceding price. Compare the count and unordered set of product names before and after sorting; do not assert relative ordering between the two $15.99 products.

### TC04 — Add a product to the cart

- **Type:** Positive
- **Priority:** P1
- **Preconditions:** Fresh browser context, unauthenticated user, empty cart.
- **Test data:** `standard_user` / `secret_sauce`; Sauce Labs Backpack, quantity 1, $29.99.
- **Steps and expected results:**
  1. Sign in and select **Add to cart** for Sauce Labs Backpack.
     - The Backpack control changes to **Remove**.
     - The cart indicator shows 1 item.
  2. Open the cart.
     - The cart shows quantity 1, Sauce Labs Backpack, and $29.99.
- **Recommended assertions:** Locate the Backpack product card by its accessible product name; assert the cart indicator's accessible name or count is 1, then assert cart item name, quantity, and price.

### TC05 — Remove a product from the cart

- **Type:** Positive
- **Priority:** P2
- **Preconditions:** Fresh browser context, unauthenticated user, empty cart.
- **Test data:** `standard_user` / `secret_sauce`; Sauce Labs Backpack.
- **Steps and expected results:**
  1. Sign in and add Sauce Labs Backpack.
     - The cart indicator shows 1 item and the product control changes to **Remove**.
  2. Select **Remove** for the Backpack on the inventory page.
     - The cart indicator returns to its empty state.
     - The Backpack product control returns to **Add to cart**.
  3. Open the cart.
     - The cart is empty and Sauce Labs Backpack is absent.
- **Recommended assertions:** Use the Backpack's observed `[data-test="remove-sauce-labs-backpack"]` control; assert the inventory cart link indicates an empty cart and the Backpack control returns to **Add to cart**. Open the cart and assert its `[data-test="cart-list"]` contains no product entries and no Sauce Labs Backpack text.

### TC06 — Verify checkout order summary and totals

- **Type:** Positive
- **Priority:** P1
- **Preconditions:** Fresh browser context, unauthenticated user, and empty cart.
- **Test data:** `standard_user` / `secret_sauce`; Sauce Labs Backpack ($29.99); first name `Test`; last name `Customer`; ZIP/postal code `12345`.
- **Steps and expected results:**
  1. Sign in, add Sauce Labs Backpack, and open the cart.
     - The cart contains one Backpack priced at $29.99.
  2. Select **Checkout**.
     - The **Checkout: Your Information** page displays First Name, Last Name, and Zip/Postal Code fields.
  3. Enter the customer test data and select **Continue**.
     - Navigation reaches `/checkout-step-two.html` and the page displays **Checkout: Overview**.
  4. Inspect the item and price summary.
     - Sauce Labs Backpack is listed with quantity 1 and price $29.99.
     - Payment Information is `SauceCard #31337`.
     - Shipping Information is `Free Pony Express Delivery!`.
     - Item total is $29.99, tax is $2.40, and total is $32.39.
- **Recommended assertions:** Assert the overview URL and heading, item name/quantity/price, payment and shipping information, and exact item-total/tax/total labels and values. Treat the displayed Item total as the subtotal: in integer cents, assert `subtotalCents === sum(productPriceCents)` and `totalCents === subtotalCents + taxCents`. For this data the expected values are subtotal 2999 cents, tax 240 cents, and total 3239 cents; integer cents avoid floating-point rounding issues.

### TC07 — Complete purchase

- **Type:** Positive
- **Priority:** P1
- **Preconditions:** Fresh browser context, unauthenticated user, and empty cart. Complete the order setup within this scenario; do not reuse another scenario's checkout.
- **Test data:** `standard_user` / `secret_sauce`; Sauce Labs Backpack; first name `Test`; last name `Customer`; ZIP/postal code `12345`.
- **Steps and expected results:**
  1. Sign in, add Sauce Labs Backpack, open the cart, and select **Checkout**.
     - The checkout information page is displayed with the three customer fields.
  2. Enter all customer data and select **Continue**.
     - The **Checkout: Overview** page is displayed.
  3. Select **Finish**.
     - Navigation reaches `/checkout-complete.html`.
     - The page displays **Checkout: Complete!**, **Thank you for your order!**, and `Your order has been dispatched, and will arrive just as fast as the pony can get there!`.
     - The cart indicator is empty.
- **Recommended assertions:** Assert the completion URL, heading and confirmation message; assert the cart indicator is empty. Do not assert transient timing or the optional PDF action.

### TC08 — Login with invalid password

- **Type:** Negative
- **Priority:** P1
- **Preconditions:** Fresh browser context at the login page; no user is authenticated.
- **Test data:** Username `standard_user`; password `wrong_password`.
- **Steps and expected results:**
  1. Enter the test username and invalid password.
     - The fields contain the supplied values.
  2. Select **Login**.
     - The browser remains on the login page.
     - An alert displays `Epic sadface: Username and password do not match any user in this service`.
     - No inventory page is displayed.
- **Recommended assertions:** Assert the login URL remains active and the exact message is visible in an alert; assert the Products heading is not visible.

### TC09 — Login with empty credentials

- **Type:** Boundary
- **Priority:** P1
- **Preconditions:** Fresh browser context at the login page; username and password are both empty.
- **Test data:** Username empty; password empty.
- **Steps and expected results:**
  1. Leave both fields empty and select **Login**.
     - The browser remains on the login page.
     - An alert displays `Epic sadface: Username is required`.
     - No inventory page is displayed.
- **Recommended assertions:** Assert the exact username-required message in an alert, remain on the login page, and verify no inventory view is shown.

### TC10 — Continue checkout with missing customer information

- **Type:** Negative
- **Priority:** P1
- **Preconditions:** Fresh browser context, unauthenticated user, and empty cart. Add a product during this scenario so checkout can be reached.
- **Test data:** `standard_user` / `secret_sauce`; Sauce Labs Backpack; First Name, Last Name, and Zip/Postal Code all empty.
- **Steps and expected results:**
  1. Sign in, add Sauce Labs Backpack, open the cart, and select **Checkout**.
     - The **Checkout: Your Information** page displays the customer information fields.
  2. Leave all three fields empty and select **Continue**.
     - The browser stays on `/checkout-step-one.html`.
     - An alert displays `Error: First Name is required`.
     - The customer information form remains visible; the overview page is not opened.
- **Recommended assertions:** Assert the exact first-name validation message in an alert, the checkout step-one URL, and visibility of the information form.

## Live Exploration Verification

All 10 requested scenarios were exercised on the live SauceDemo site using Playwright Test MCP, with `tests/seed.spec.ts` used for setup. During this refinement, all six inventory images reported `complete` with positive natural width and height; sorting retained all six product identities and yielded prices of 799, 999, 1599, 1599, 2999, and 4999 cents; removing the Backpack and opening the cart showed `Cart, empty` with no product entries; and checkout displayed item total $29.99, tax $2.40, and total $32.39. The observed empty-login validation prioritizes the username message (`Epic sadface: Username is required`); the observed empty-checkout validation prioritizes the first-name message (`Error: First Name is required`). No scenarios could not be verified.

## Automation Notes

- Keep each test isolated with a fresh browser context and its own login/cart setup where applicable.
- Configure Playwright's `testIdAttribute` as `data-test` (for example, `use: { testIdAttribute: 'data-test' }`) so `getByTestId()` targets the application's observed stable test hooks.
- Prefer verified `data-test` selectors for inventory cards, product names/prices/images, sort control, cart actions, and form fields. Use accessible locators only for roles/names confirmed in the live accessibility snapshot; do not infer a role from a `data-test` hook or visual appearance.
- Use Playwright Test web-first assertions. For images, assert the loaded state and positive natural dimensions, not only visibility.
- A Page Object Model and shared authenticated fixture may reduce repetition, but each test must still begin with deterministic, isolated application state.
- This document is a test plan only; no automated tests, Page Objects, fixtures, or project configuration were added.
