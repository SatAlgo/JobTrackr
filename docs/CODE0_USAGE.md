# Code0 usage log (fill-in template)

> **How to use this file:** install [Code0](https://marketplace.visualstudio.com/items?itemName=frigga.code0) in VS Code, open this repo, and run each activity below with the suggested prompt. Replace every `[[ ... ]]` with what actually happened. Keep it honest - reviewers value "Code0 suggested X, I rejected it because Y" as much as a perfect result.
> Tip: take a screenshot of each Code0 conversation and put it in `docs/code0/` - link it in the "Evidence" line.

---

## Activity 1 - Understanding the codebase / architecture review

- **Goal:** Get a walkthrough of the request flow and spot structural weaknesses.
- **Files:** `backend/src/app.js`, `routes/`, `controllers/`, `services/`, `middleware/`
- **Suggested prompt:** *"Explain how a POST /api/applications request flows through this Express app, from route to database. Point out any layering or error-handling issues."*
- **What Code0 produced:** [[ summary of the explanation / suggestions ]]
- **What I independently verified:** [[ e.g. traced the chain myself in `application.routes.js`; confirmed `validate()` stores data on `req.valid`; checked that every error ends in `errorHandler.js` ]]
- **Accepted / rejected:** [[ which suggestions you kept and why ]]
- **Outcome:** [[ e.g. "No change needed" or "Moved X into the service layer" ]]
- **Evidence:** [[ screenshot link / commit hash ]]

## Activity 2 - Validation & API hardening

- **Goal:** Make sure the Zod schemas match the Mongoose model and reject bad input.
- **Files:** `backend/src/validators/application.validator.js`, `backend/src/models/Application.js`
- **Suggested prompt:** *"Compare the Zod schemas with the Mongoose schema. Are there fields, limits or edge cases (empty strings, dates, URLs, unknown keys) that are inconsistent or not validated?"*
- **What Code0 produced:** [[ ... ]]
- **What I independently verified:** [[ e.g. sent `curl` requests with `status: "hired"`, `jobUrl: "not-a-url"`, extra `userId` field and confirmed 400 + field-level `details` ]]
- **Accepted / rejected:** [[ ... ]]
- **Outcome:** [[ ... ]]
- **Evidence:** [[ ... ]]

## Activity 3 - Writing / extending integration tests

- **Goal:** Increase coverage of the API, especially multi-user data isolation.
- **Files:** `backend/tests/applications.test.js`
- **Suggested prompt:** *"Suggest additional supertest cases for this file, focusing on authorization (user A vs user B), pagination edge cases and error responses."*
- **What Code0 produced:** [[ ... ]]
- **What I independently verified:** [[ ran `yarn test`, checked each new test fails if I break the code it covers (e.g. remove `userId` from the query in `getById`) ]]
- **Accepted / rejected:** [[ ... ]]
- **Outcome:** [[ e.g. "17 → N tests, all passing" ]]
- **Evidence:** [[ ... ]]

## Activity 4 - Debugging

- **Goal:** Diagnose a real bug hit during development.
- **Candidate bugs** (pick the one you reproduce, or log your own):
  - Jest hanging forever on `mongoose.connect` → replaced with `node:test`
  - Duplicate timeline entries when re-selecting the same status
  - Search with `.*` returning every record (unescaped regex)
- **Suggested prompt:** *"`[paste symptom / error]`. Here is the relevant code. What is the root cause and the minimal fix?"*
- **What Code0 produced:** [[ ... ]]
- **What I independently verified:** [[ reproduced before the fix, wrote/ran the regression test, confirmed after the fix ]]
- **Outcome:** [[ ... ]]
- **Evidence:** [[ ... ]]

## Activity 5 - React component refactor / UX

- **Goal:** Keep components small and readable; improve form UX.
- **Files:** `frontend/src/components/applications/ApplicationFormDialog.jsx`, `hooks/useApplications.js`
- **Suggested prompt:** *"Review this React form component. Is the client-side validation consistent with the API, and can the component be simplified without changing behaviour?"*
- **What Code0 produced:** [[ ... ]]
- **What I independently verified:** [[ submitted empty form, invalid URL, and a server-side error; confirmed inline messages appear under the right field ]]
- **Accepted / rejected:** [[ ... ]]
- **Outcome:** [[ ... ]]
- **Evidence:** [[ ... ]]

---

## Reflection (3-5 sentences)

[[ Where Code0 saved the most time, where it was wrong or over-engineered, and how you checked its output before trusting it. ]]
