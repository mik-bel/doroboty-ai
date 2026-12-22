# Release, rollback and recovery

The application is a static frontend: a release is a set of files built from one Git commit. There is no server, database or account system, so rollback and recovery mean publishing a known-good commit again. Fill in the **TBD** fields once a hosting provider is chosen.

## Facts

| Item                              | Value                                                                                  |
| --------------------------------- | -------------------------------------------------------------------------------------- |
| Purpose                           | Test copy of the prototype, shared with 2-3 people by link. Example data only.         |
| Hosting provider                  | Netlify, Free plan (static site, no server)                                            |
| Public address                    | TBD: chosen when the Netlify project is created (`<name>.netlify.app`); record it here |
| Incident owner (first responder)  | Mikita. Contact: direct message to the testers' group                                  |
| Who may publish and roll back     | Mikita (owner of the Netlify project)                                                  |
| Expected traffic and budget       | 2-3 people, 15 MB site. Free plan, no payment method; see limits below                 |
| Support contact shown to visitors | None on the page; testers contact Mikita directly                                      |

Netlify's Free plan is credit based (300 credits a month, a hard limit, no automatic recharge). A site that uses them up is paused until the next billing cycle; it is not charged. A few testers visiting a 15 MB site stay far below that. The sign of a problem is the site showing Netlify's paused page, and Netlify emails the account owner.

## Release (Netlify connected to the GitHub repository)

Build settings live in `netlify.toml` (command `npm run build`, publish directory `dist`, Node 24), so nothing needs to be typed into Netlify's build form.

1. Work happens on a branch. Open a pull request to `main` and wait for CI (`./scripts/verify`) to pass.
2. Merge to `main`. For the first test run it is also fine to publish the `redesign-portal-v3` branch.
3. In Netlify create a project from the GitHub repository `mik-bel/doroboty-ai`, choose the branch and confirm that the settings read from `netlify.toml` are shown. Choose the site name; it becomes the address.
4. Netlify builds from the exact commit. After a successful deploy, open the deploy's page in Netlify and write down the commit hash and the address in the table above.
5. Run the smoke check below on the public address.

The build uses relative asset paths (`base: "./"`) and hash routes (`/#/...`), so it works at a root address without server rewrites.

## Smoke check after publishing (about 5 minutes)

1. Open the public address: the home page loads with fonts and the ring on the hero.
2. Open a deep link in a new tab, for example `/#/oferty/ai-product-manager`, and reload it: the offer is shown.
3. Choose a person, walk through offer → application → employer decision with example data.
4. Check the footer text and that the browser console shows no errors.
5. Check that nothing is requested from other hosts (Network tab shows only the app's own address).

If any step fails, roll back (below) and tell the incident owner.

## Rollback to the previous version

No stored data is migrated, so rollback only swaps files.

1. In Netlify open the project's **Deploys** list and open the last deploy that passed the smoke check.
2. Use **Publish deploy** on that deploy's page. Netlify makes the existing deploy live again without a new build, so it is instant.
3. Netlify warns that with automatic publishing on, the next push to the connected branch replaces the rolled-back version. Stop auto publishing (or avoid pushing) until the problem is fixed.
4. Repeat the smoke check.

A visitor's saved scenario lives in their browser. If a release changes the saved-data format, old saves are validated on load and an unreadable save is never overwritten automatically (see `docs/SECURITY.md`).

## Recovery when the site does not work

1. Open the address from another network or device and check Netlify's status page.
2. If the site shows a Netlify "paused" page, the Free plan limit is used up; wait for the next cycle or tell the testers.
3. If the last release is the suspect, roll back as above.
4. If Netlify is down, wait; for a test site this is acceptable.
5. Tell the testers in the group that the demo is temporarily unavailable.
6. Afterwards write down what failed and what was changed.

## Rehearse once

Rolling back once on Netlify before sharing is useful but was consciously skipped for this test site (risk accepted by Mikita, 2026-12-22). Record the date and result here when it is done: **not yet rehearsed**.
