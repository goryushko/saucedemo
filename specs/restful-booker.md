# Restful Booker API Test Plan

## Assignment requirements

Automate authentication, booking creation, retrieval, full update, deletion, and verification that a deleted booking is absent. Include invalid-credential, unauthorized-update, and unauthorized-delete coverage. This plan defines exactly four independent scenarios; it does not implement automation.

## API overview

- **Base URL:** `https://restful-booker.herokuapp.com`
- **Documentation:** [Restful Booker API documentation](https://restful-booker.herokuapp.com/apidoc)
- **Scope:** JSON requests and responses for `POST /auth`, `POST /booking`, `GET /booking/{id}`, `PUT /booking/{id}`, and `DELETE /booking/{id}`.
- **Protocol:** HTTPS.

The API also documents XML and URL-encoded representations. They were not exercised; the planned tests use JSON.

## Authentication mechanism

`POST /auth` accepts a JSON object with string fields `username` and `password`. The documented example credentials `admin` / `password123` returned HTTP 200 and a JSON object with a non-empty string `token`. The observed token was an opaque 16-character lowercase hexadecimal value; do not assert this length or pattern because it is not documented or guaranteed.

For authorized booking mutations, send the token as `Cookie: token=<token>`. The live probes confirmed that this Cookie header authorizes PUT and DELETE. The documentation also lists Basic authentication as an alternative, but it was not tested. Do not rely on an automatically persisted cookie: attach the Cookie explicitly only to authorized requests.

Invalid credentials were observed to return HTTP 200 with `{"reason":"Bad credentials"}`, not an HTTP authentication error and not a token. See [Observed discrepancies, assumptions, and limitations](#observed-discrepancies-assumptions-and-limitations).

## Verified endpoint behavior

All statuses and body formats below were observed in direct HTTPS requests to the live API on 2026-11-30. JSON requests used `Content-Type: application/json`; requests asked for JSON with `Accept: application/json`. For authenticated mutations, the token was sent in the Cookie header. Unauthenticated probes used a client with cookie handling disabled.

The documentation specifies `Content-Type: application/json` for `POST /auth`; `Content-Type` and `Accept` for `POST /booking`; `Accept` for `GET /booking/{id}`; `Content-Type`, `Accept`, and either Cookie-token or Basic authorization for `PUT /booking/{id}`; and Cookie-token or Basic authorization for `DELETE /booking/{id}`. Its DELETE examples also include `Content-Type: application/json`. The live DELETE probes succeeded using the Cookie without a request body or Content-Type; the test cases include the documented Content-Type for consistency. Exact response media types are observed values, not assumptions based on `Accept`.

| Request                                                             | Observed status and response format | Observed result                                                                  |
| ------------------------------------------------------------------- | ----------------------------------- | -------------------------------------------------------------------------------- |
| `POST /auth` with valid credentials                                 | `200`, `application/json`           | `{"token":"<non-empty opaque string>"}`                                          |
| `POST /auth` with invalid credentials                               | `200`, `application/json`           | `{"reason":"Bad credentials"}`; no token field                                   |
| `POST /booking` with a complete JSON booking                        | `200`, `application/json`           | Object with numeric `bookingid` and `booking` object matching the submitted data |
| `GET /booking/{id}` for an existing booking                         | `200`, `application/json`           | Booking object matching its persisted data                                       |
| `PUT /booking/{id}` with a valid token Cookie and full JSON booking | `200`, `application/json`           | Updated booking object; subsequent GET confirmed persistence                     |
| `PUT /booking/{id}` without authorization                           | `403`, `text/plain`                 | `Forbidden`; subsequent GET showed the original booking was unchanged            |
| `DELETE /booking/{id}` with a valid token Cookie                    | `201`, `text/plain`                 | `Created`                                                                        |
| `DELETE /booking/{id}` without authorization                        | `403`, `text/plain`                 | `Forbidden`; subsequent GET showed the booking still existed unchanged           |
| `GET /booking/{id}` after successful deletion                       | `404`, `text/plain`                 | `Not Found`                                                                      |

Booking IDs are JSON numbers in create responses (for example, `5028`), not values to hardcode. All fields documented for a full booking were sent and echoed with these types:

| Field                   | JSON type | Observed / documented shape       |
| ----------------------- | --------- | --------------------------------- |
| `firstname`             | string    | Guest first name                  |
| `lastname`              | string    | Guest last name                   |
| `totalprice`            | number    | Integer price in the probes       |
| `depositpaid`           | boolean   | `true` or `false`                 |
| `bookingdates`          | object    | Contains `checkin` and `checkout` |
| `bookingdates.checkin`  | string    | ISO date, `YYYY-MM-DD`            |
| `bookingdates.checkout` | string    | ISO date, `YYYY-MM-DD`            |
| `additionalneeds`       | string    | Additional request text           |

The documentation marks all these fields as required in a full create/update payload. The tests should send every field. This investigation did not test omitted fields or other input types.

## Observed request and response examples

These are representative live observations. The token is redacted; the booking ID and probe names shown are from the investigation, and those records have since been deleted.

**Authentication request**

```http
POST /auth
Content-Type: application/json
Accept: application/json

{"username":"admin","password":"password123"}
```

Successful response (token value redacted):

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"token":"<redacted non-empty string>"}
```

Invalid-credential response:

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"reason":"Bad credentials"}
```

**Create request and response**

```http
POST /booking
Content-Type: application/json
Accept: application/json

{"firstname":"ResearchLife20261130230040325","lastname":"AutomationProbe","totalprice":321,"depositpaid":true,"bookingdates":{"checkin":"2027-02-01","checkout":"2027-02-05"},"additionalneeds":"Probe-Life"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"bookingid":5028,"booking":{"firstname":"ResearchLife20261130230040325","lastname":"AutomationProbe","totalprice":321,"depositpaid":true,"bookingdates":{"checkin":"2027-02-01","checkout":"2027-02-05"},"additionalneeds":"Probe-Life"}}
```

**Update request and persisted response**

```http
PUT /booking/5028
Content-Type: application/json
Accept: application/json
Cookie: token=<token>

{"firstname":"ResearchLife20261130230040325","lastname":"UpdatedProbe","totalprice":654,"depositpaid":false,"bookingdates":{"checkin":"2027-03-10","checkout":"2027-03-14"},"additionalneeds":"Updated requirement"}
```

The PUT returned HTTP 200 with a JSON booking object equal to the submitted update. A subsequent GET returned the same updated object.

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"firstname":"ResearchLife20261130230040325","lastname":"UpdatedProbe","totalprice":654,"depositpaid":false,"bookingdates":{"checkin":"2027-03-10","checkout":"2027-03-14"},"additionalneeds":"Updated requirement"}
```

An unauthenticated PUT or DELETE returned:

```http
HTTP/1.1 403 Forbidden
Content-Type: text/plain; charset=utf-8

Forbidden
```

**Delete and missing-booking responses**

```http
DELETE /booking/5028
Cookie: token=<token>

HTTP/1.1 201 Created
Content-Type: text/plain; charset=utf-8

Created
```

A subsequent `GET /booking/5028` returned HTTP 404, `Content-Type: text/plain; charset=utf-8`, body `Not Found`.

## Test data strategy

- Use the documented public test credentials `admin` / `password123`; never assert a fixed token.
- For each booking scenario, construct a complete local JSON booking object before sending the request. Use that independent object as the expected value for create, retrieve, update, and unchanged-data assertions; never build expected data from an API response.
- Use distinct, run-unique guest names (for example, a scenario prefix plus a locally generated run identifier) so parallel executions are easy to distinguish. Store the exact generated input locally and reuse it for assertions.
- Use numeric `totalprice`, boolean `depositpaid`, an object for `bookingdates`, and ISO date strings for both dates. Keep dates and all other expected fields explicit in the test data.
- Obtain each booking ID only from that test's successful create response. Validate that it is a number before using it. Never use an existing or hardcoded booking ID.
- Treat response media type as significant: parse JSON only when the response `Content-Type` is JSON. For delete, forbidden, and missing-record responses, assert the observed plain-text format and body. Compare media types without requiring a particular charset parameter.

## Test cases

### API01 — Complete booking lifecycle

- **Objective:** Verify valid authentication and that a booking can be created, retrieved, fully updated, retrieved again, deleted, and confirmed absent.
- **Classification:** Positive, end-to-end.
- **Preconditions:** API is reachable over HTTPS; documented test credentials are available. No booking or state from another test is required.
- **Test data:** Initial booking object (all values are independent test data): `{"firstname":"API01-<run-id>","lastname":"Lifecycle","totalprice":321,"depositpaid":true,"bookingdates":{"checkin":"2027-02-01","checkout":"2027-02-05"},"additionalneeds":"Breakfast"}`. Update object: `{"firstname":"API01-<run-id>","lastname":"LifecycleUpdated","totalprice":654,"depositpaid":false,"bookingdates":{"checkin":"2027-03-10","checkout":"2027-03-14"},"additionalneeds":"Late checkout"}`. Generate `<run-id>` locally before sending either request.
- **Actions and expected results:**
  1. Send `POST /auth` with `Content-Type: application/json`, `Accept: application/json`, and body `{"username":"admin","password":"password123"}`. Expect `200` and JSON with a non-empty string `token`. Assert the token is present; do not assert its exact value or format.
  2. Send `POST /booking` with `Content-Type: application/json`, `Accept: application/json`, and the initial booking object. Expect `200` and JSON with numeric `bookingid` plus a `booking` object. Capture the ID immediately for cleanup. Assert the ID is numeric and the returned `booking` equals the initial local object.
  3. Send `GET /booking/{bookingid}` with `Accept: application/json` and no authorization. Expect `200` and JSON. Assert all booking fields and nested dates equal the initial local object.
  4. Send `PUT /booking/{bookingid}` with `Content-Type: application/json`, `Accept: application/json`, `Cookie: token=<token>`, and the full update object. Expect `200` and JSON. Assert the response equals the update object.
  5. Send `GET /booking/{bookingid}` with `Accept: application/json`. Expect `200` and JSON. Assert the persisted booking equals the update object.
  6. Send `DELETE /booking/{bookingid}` with `Content-Type: application/json`, `Accept: application/json`, and `Cookie: token=<token>` (no request body). Expect `201`, `text/plain`, and body `Created`.
  7. Send `GET /booking/{bookingid}` with `Accept: application/json`. Expect `404`, `text/plain`, and body `Not Found`. Assert that the deleted booking is no longer retrievable.
- **Explicit assertions:** Status and media type for every response; non-empty token; numeric dynamic ID; create and update response structure; full equality of initial and updated booking data on both write responses and subsequent GETs; exact deletion and missing-record responses.
- **Cleanup:** Register the captured ID for cleanup before other assertions. If no DELETE has been attempted, clean up with valid authorization. If DELETE was attempted but the following GET did not confirm `404` (including a failed or timed-out GET), check the owned booking with a fresh GET before attempting another deletion: `404` means cleanup is complete; `200` means the booking still exists and may be deleted with valid authorization. If the check cannot establish whether it exists, report cleanup uncertainty separately and do not retry the mutation blindly. Never clean up an ID not returned by this test's create response.

### API02 — Authentication with invalid credentials

- **Objective:** Verify the live API's invalid-credential response and ensure it does not issue a token.
- **Classification:** Negative.
- **Preconditions:** API is reachable over HTTPS. This scenario creates no booking and requires no prior authentication.
- **Test data:** Invalid password: `not-a-valid-password`; username: `admin`.
- **Request:** `POST /auth` with `Content-Type: application/json`, `Accept: application/json`, and body `{"username":"admin","password":"not-a-valid-password"}`.
- **Expected result and assertions:** Expect observed status `200`, JSON media type, and body `{"reason":"Bad credentials"}`. Assert `reason` equals `Bad credentials` and the response has no `token` property. Do not expect `401` for this API behavior.
- **Cleanup:** None.

### API03 — Update booking without authorization

- **Objective:** Verify that an unauthenticated full update is rejected and leaves the booking unchanged.
- **Classification:** Negative.
- **Preconditions:** API is reachable over HTTPS; documented test credentials are available for cleanup. No prior booking or authentication context is required.
- **Test data:** Create a complete booking object with unique local name `API03-<run-id>`, last name `UnauthUpdate`, total price `321`, deposit paid `true`, dates `2027-02-01` / `2027-02-05`, and additional needs `Original API03`. Attempted update uses the same first name but changes the last name to `ShouldNotPersist`, price to `999`, deposit to `false`, dates to `2027-03-10` / `2027-03-14`, and additional needs to `Unauthorized change`.
- **Actions and expected results:**
  1. Send `POST /booking` with `Content-Type: application/json`, `Accept: application/json`, and the create object. Expect `200` JSON with numeric `bookingid`. Capture the ID for cleanup and assert returned booking data equals the local create object.
  2. Using a fresh, isolated Playwright `APIRequestContext` with no inherited authentication cookies or default authorization headers, and no explicitly supplied authentication credentials, send `PUT /booking/{bookingid}` with `Content-Type: application/json`, `Accept: application/json`, and the attempted-update body. Expect `403`, `text/plain`, body `Forbidden`.
  3. Send `GET /booking/{bookingid}` with `Accept: application/json`. Expect `200` JSON and assert every field, including nested dates, still equals the original local create object.
- **Explicit assertions:** Create ID and object shape; forbidden status, media type, and body; booking existence and full data equality to the original request after the rejected update.
- **Cleanup:** In `finally`, delete only the dynamic ID created by this test, using a separate authenticated context. If cleanup DELETE was attempted but its outcome is uncertain, GET the owned ID first: treat `404` as complete and perform authorized cleanup only if GET confirms the booking still exists. If GET cannot establish existence, report cleanup uncertainty separately; do not blindly repeat DELETE.

### API04 — Delete booking without authorization

- **Objective:** Verify that an unauthenticated delete is rejected and leaves the booking present and unchanged.
- **Classification:** Negative.
- **Preconditions:** API is reachable over HTTPS; documented test credentials are available for cleanup. No prior booking or authentication context is required.
- **Test data:** Create a complete booking object with unique local name `API04-<run-id>`, last name `UnauthDelete`, total price `432`, deposit paid `false`, dates `2027-04-01` / `2027-04-05`, and additional needs `Original API04`.
- **Actions and expected results:**
  1. Send `POST /booking` with `Content-Type: application/json`, `Accept: application/json`, and the create object. Expect `200` JSON with numeric `bookingid`. Capture the ID for cleanup and assert returned booking data equals the local create object.
  2. Using a fresh, isolated Playwright `APIRequestContext` with no inherited authentication cookies or default authorization headers, and no explicitly supplied authentication credentials, send `DELETE /booking/{bookingid}` with `Content-Type: application/json` and `Accept: application/json` (no request body). Expect `403`, `text/plain`, body `Forbidden`.
  3. Send `GET /booking/{bookingid}` with `Accept: application/json`. Expect `200` JSON and assert the booking still exists and every field equals the original local create object.
- **Explicit assertions:** Create ID and object shape; forbidden status, media type, and body; booking existence and full data equality to the original request after the rejected delete.
- **Cleanup:** In `finally`, use a separate authenticated context. Since this scenario has already attempted DELETE, first GET the owned ID: if it returns `404`, cleanup is complete; if it returns `200`, delete that booking with valid authorization. If the GET fails or times out, report cleanup uncertainty separately and do not repeat DELETE blindly. Delete only the ID created by this test.

## Test independence and cleanup strategy

- Implement API01 as one test containing its entire lifecycle; do not split it into dependent tests.
- API01, API03, and API04 each create and own their booking. API02 does not use a booking. Every run obtains IDs dynamically, and no scenario relies on another's token, ID, or data.
- Use isolated API request contexts per test. In API03 and API04, the unauthenticated mutation must use a fresh, isolated Playwright `APIRequestContext` with no inherited authentication cookies, no default authorization headers, and no explicitly supplied authentication credentials. Keep authenticated cleanup separate from the unauthorized mutation context.
- Locally generated unique data and isolated request contexts make the scenarios suitable for parallel execution without selecting, editing, or deleting another test's booking. They do not guarantee stability of the shared public API: external data resets, third-party activity, and service availability remain environmental risks.
- Register each created ID for cleanup as soon as it is available. Cleanup belongs in `finally` and may target only those registered IDs. Before repeating any attempted DELETE, GET the owned ID: `404` means cleanup is complete; if it still exists (`200`), perform authorized cleanup. If GET fails or times out, report cleanup uncertainty separately and do not repeat DELETE blindly.
- Preserve the original test failure if cleanup also fails: report cleanup failure as additional diagnostics without replacing the primary error. If cleanup is the only failure, fail the test and report the ID and cleanup response. Do not silently ignore cleanup failures.
- Do not retry mutations blindly: a timed-out create/delete may have succeeded. If a create response yields no usable ID, report that the record cannot be safely identified rather than searching for or deleting unrelated records.

## Requirements traceability matrix

| Assignment requirement                                                          | Scenario            |
| ------------------------------------------------------------------------------- | ------------------- |
| Authenticate successfully and verify a non-empty token                          | API01               |
| Create a booking and verify ID, structure, and data                             | API01, API03, API04 |
| Retrieve and verify persisted booking data                                      | API01, API03, API04 |
| Fully update a booking and verify persisted updated data                        | API01               |
| Delete a booking and verify it no longer exists                                 | API01               |
| Invalid credentials, actual response, and no token                              | API02               |
| Reject update without authorization; original data unchanged                    | API03               |
| Reject delete without authorization; booking unchanged                          | API04               |
| Independent test data, dynamic IDs, parallel-execution suitability, and cleanup | API01–API04         |

## Observed discrepancies, assumptions, and limitations

- **Invalid credentials:** The docs describe successful token creation but do not specify an invalid-credential response. The live API returned HTTP 200 with JSON `{"reason":"Bad credentials"}` and no token. The plan asserts this observed behavior and does not substitute a conventional `401`.
- **Unauthorized mutations:** The docs say PUT/DELETE require authorization but do not specify the rejection status/body. Live requests without authorization returned HTTP 403, `text/plain`, `Forbidden`; the plan asserts that observed response.
- **Deletion:** The docs show a successful DELETE as HTTP 201, and the live API returned HTTP 201 with plain-text `Created`. The subsequent GET returned HTTP 404 with plain-text `Not Found`.
- **Content types:** Successful authentication, create, get, and update responses were JSON; DELETE, unauthorized mutation, and missing-booking responses were plain text. Tests must inspect the media type before parsing instead of assuming every body is JSON.
- **Representation and auth options:** XML/URL-encoded payloads and Basic authorization are documented but were not exercised. Only JSON and token Cookie authorization are in scope.
- **Shared environment:** These live results are point-in-time observations from the public test service. The service may reset data or change behavior; keep the tests limited to IDs they create and report any observed drift rather than broadening scope or deleting records by search.
- **Cleanup verification:** All six dynamically created investigation booking IDs (`4282`, `4292`, `4305`, `5028`, `5036`, and `5049`) returned HTTP 404 after cleanup. The `lastname=AutomationProbe` listing returned an empty array. An earlier redundant cleanup attempt for the already-deleted lifecycle record returned 405; a follow-up GET confirmed it was absent. No investigation booking remains.
- **Scope:** This is a research/test-planning document only. No automation tests, API clients, fixtures, framework changes, or dependencies were added.
