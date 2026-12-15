# Spec: Placeholder Avatar on Vaccinations and Medical Records

## Problem Statement

As an Administrator reviewing clinical work, I open Vaccinations and Medical Records and look at the PET column for pets that have no uploaded photo, such as Luna, Rex, Mimi, and Buddy. Next to each of those pets' names there is blank white space where a Pet Avatar should be. On Pet Profiles, pets without an uploaded photo — such as browny, nyeti, Karl, and Power — show a solid colored circular Placeholder Avatar, so the same pet looks complete there and incomplete everywhere else. The blank space reads as missing data, breaks my ability to scan rows by the familiar colored marker, and makes me wonder whether those pets' records are fully loaded.

## Solution

Every pet is represented by a Pet Avatar everywhere it appears. When a pet has a displayable photo, that photo is shown as before. When no photo can be displayed, a solid colored circular Placeholder Avatar is shown instead — the same appearance, and the same color for the same pet, on Pet Profiles, Vaccinations, Medical Records, and every other place a Pet Avatar appears. The Administrator never sees blank space in place of a pet's identity marker.

## User Stories

1. As an Administrator, I want to see a Placeholder Avatar next to a pet's name on Vaccinations when that pet has no uploaded photo, so that the row looks complete and the pet is visually identifiable while I scan vaccination records.
2. As an Administrator, I want to see a Placeholder Avatar next to a pet's name on Medical Records when that pet has no uploaded photo, so that the row looks complete and the pet is visually identifiable while I scan medical records.
3. As an Administrator, I want the Placeholder Avatar on Vaccinations and Medical Records to look the same as the one on Pet Profiles, so that a pet's identity marker is consistent wherever I encounter that pet.
4. As an Administrator, I want a given pet to keep the same Placeholder Avatar color across Pet Profiles, Vaccinations, and Medical Records, so that I can recognize the same pet by its color from page to page.
5. As an Administrator, I want a pet's Placeholder Avatar color to stay the same every time I revisit a page, so that the marker is a stable identifier rather than decoration that changes on each view.
6. As an Administrator, I want pets with an uploaded photo to keep showing that photo on Vaccinations and Medical Records, so that fixing the Placeholder Avatar does not change anything for pets that already display correctly.
7. As an Administrator, I want a pet whose photo cannot be loaded to show a Placeholder Avatar instead of a broken or blank image, so that a loading failure never leaves empty space in a clinical table.
8. As an Administrator, I want no blank white space next to any pet's name on Vaccinations, so that I never mistake a missing-looking marker for missing or incomplete record data.
9. As an Administrator, I want no blank white space next to any pet's name on Medical Records, so that I can trust that the table is fully rendered when I review a pet's clinical history.
10. As an Administrator, I want Placeholder Avatars sized to fit the table they appear in, so that dense clinical tables stay compact while larger displays can show a larger marker.
11. As an Administrator, I want Placeholder Avatars to appear on the mobile layout of Vaccinations and Medical Records just as on the desktop layout, so that the pet's identity is clear on any screen size.
12. As an Administrator, I want the same solid colored circle bearing the pet's initials, matching Pet Profiles, so that the Placeholder Avatar is one consistent visual convention across the system.
13. As a clinic staff member opening a pet's details from clinical pages, I want that pet's Pet Avatar to show a Placeholder Avatar when it has no photo, so that the pet remains identifiable in the details view as well.
14. As an Administrator, I want Placeholder Avatars to appear for photoless pets on dashboard and appointment views too, so that no page in the system shows blank space for a pet without a photo.
15. As an Administrator, I want pets with photos and pets without photos to sit at the same size and alignment in the PET column, so that rows line up evenly regardless of which kind of Pet Avatar each pet has.
16. As an Administrator, I want the Placeholder Avatar to be a circle in the pet's assigned color, so that photoless pets remain distinguishable from one another at a glance by color and by name together.
17. As an Administrator, I want opening Vaccinations or Medical Records for pets such as Luna, Rex, Mimi, and Buddy to show their Placeholder Avatars immediately as part of the table, so that the page feels finished without me investigating whether data failed to load.
18. As an Administrator, I want the fix to require no new data entered for existing pets, so that pets recorded before this change — with no photo and no stored avatar color — display correctly with no backfill or migration.
19. As an Administrator, I want the Placeholder Avatar to appear whenever no photo can be displayed for any reason, so that "no photo uploaded" and "photo failed to load" both end in the same complete-looking row.
20. As a clinic staff member reviewing many pets in sequence, I want each pet's colored marker beside its name on every clinical page, so that I can move between Pet Profiles, Vaccinations, and Medical Records without re-learning which marker belongs to which pet.

## Implementation Decisions

- The fix is made once, in the shared Pet Avatar, rather than separately in the Vaccinations and Medical Records tables. Both pages already render pets through that shared Pet Avatar; the missing color was lost inside it, so correcting it there repairs every caller at once.
- When no photo is displayed, the Placeholder Avatar combines the size and shape requested by the calling view with the pet's assigned color. Previously those two inputs were alternatives rather than complements: supplying a view-specific size discarded the color entirely.
- The Placeholder Avatar is a solid colored circle bearing the pet's initials, matching Pet Profiles. (Supersedes the earlier empty-circle decision at the Administrator's request.)
- A pet's Placeholder Avatar color is unchanged from the existing assignment: caller-supplied, derived stably from the pet's identity, using the existing palette. The same pet therefore keeps the same color on every page and view. No avatar color is stored on the pet record.
- The Placeholder Avatar is shown whenever no photo can be displayed — both when the pet has no uploaded photo and when an uploaded photo fails to load. Photo loading itself, and the display of successfully loaded photos, are unchanged.
- No schema changes, no API changes, and no new pet or photo data are required. Existing pets with no photo display correctly with no backfill.
- The domain language is adopted as recorded in the project glossary: **Pet Avatar** for the circular identity image, and **Placeholder Avatar** for the solid colored circle shown when no photo can be displayed. No architectural decision record is needed: the change is small and easily reversed, and it records no contested trade-off.
- All existing callers of the shared Pet Avatar benefit without modification, including the pet details view, whose caller-chosen color is now honored as intended rather than discarded.

## Testing Decisions

- A good test verifies externally visible behavior — what a user sees rendered — not internal state, effects, or implementation mechanics.
- There is exactly one test seam: the rendered output of the shared Pet Avatar. Given a pet with no photo and a requested size, the test asserts a circular placeholder of that size in the pet's assigned color is what appears. Given a pet photo that fails to load, the test asserts the same placeholder appears. Given a pet photo that loads, the test asserts the photo appears instead.
- Testing at this single seam covers Vaccinations, Medical Records, and every other view that renders a Pet Avatar, because they all share it. No per-page tests are needed for this behavior, and no page-specific rendering logic is tested beyond what the shared seam already guarantees.
- The photo-load boundary is the only external interaction a test needs to control, at the existing service seam the Pet Avatar already uses to fetch pet photos; success and failure at that boundary are the two cases that matter.
- The codebase currently has no automated tests and no test runner configured, so establishing a minimal component-rendering test setup at this seam is part of the work. There is no prior art in the codebase to imitate.
- In addition to automated tests at the seam, the build must pass, and manual verification as an Administrator should confirm the acceptance examples: pets without photos (for example Luna, Rex, Mimi, Buddy) show Placeholder Avatars in the PET column on both Vaccinations and Medical Records, in matching colors to Pet Profiles, on desktop and mobile layouts.

## Out of Scope

- Deduplicating the avatar color palette and its assignment logic, which is currently repeated by each page. Consolidating it behind the Pet Avatar is a worthwhile future refactor, but it is not required to fix the missing Placeholder Avatar and is excluded to keep this change minimal.
- Changing the pet details view to use the pet's assigned Placeholder Avatar color instead of its own caller-chosen color. Its intended color now renders; unifying it with the per-pet color is a separate design decision.
- The Documents view, which shows a small colored dot for a pet and never a photo. Whether it should show Pet Avatars is a separate product question, untouched here.
- Changing the appearance on Pet Profiles beyond adding initials to its Placeholder Avatar, or redesigning Pet Avatars in any view.
- Anything about uploading, replacing, or managing pet photos, and any change to how pets or photos are stored.
- User account avatars, which use their own coloring and are unaffected.

## Further Notes

- This spec synthesizes decisions already confirmed during design: fix the shared Pet Avatar once; empty solid circle, no initial; same per-pet color everywhere; placeholder for missing or unloadable photos alike; adopt the glossary terms Pet Avatar and **Placeholder Avatar**; create the glossary, with no ADR.
- Acceptance examples from the original report: photoless pets on Pet Profiles (browny, nyeti, Karl, Power) already display correctly and must not change; photoless pets on Vaccinations and Medical Records (Luna, Rex, Mimi, Buddy) are the regression cases.
- The agreed test seam is the single seam described under Testing Decisions; it was not separately confirmed with the user, per this spec workflow's no-interview instruction, and is recorded here for review.
- Publication note: no issue tracker or triage-label vocabulary was provided with this request, and none is configured in the repository (no agent/issue-tracker setup, and the GitHub CLI is unavailable in this environment), so this spec has been written to the repository rather than published to an issue tracker. Run `/setup-matt-pocock-skills` to configure the tracker and labels, after which this spec should be published to it with the `ready-for-agent` label. No additional triage is needed.
