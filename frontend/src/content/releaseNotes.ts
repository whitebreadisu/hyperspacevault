// BL-184: content module for the "New Arrivals" release-notes surface.
// Pure data + types -- no formatting/rendering logic lives here (that's
// screens/notes/NewArrivalsPage.tsx and utils/releaseNotesSeen.ts). Newest
// first; `key` is the stable identity utils/releaseNotesSeen.ts's
// unread-tracking compares against (the version string for releases,
// `a-<date>` for announcements -- no announcements exist yet, but the
// `announcement` variant is part of the locked design so dated, unversioned
// entries can join the same chronological list later without a shape
// change).

export interface ReleaseNoteItem {
  title: string;
  body: string;
}

export interface ReleaseNoteSection {
  heading?: string;
  emoji?: string;
  items: ReleaseNoteItem[];
}

export type ReleaseNotesEntry =
  | {
      kind: "release";
      key: string;
      version: string;
      date: string;
      title: string;
      sections: ReleaseNoteSection[];
    }
  | {
      kind: "announcement";
      key: string;
      date: string;
      title: string;
      body: string;
    };

export const RELEASE_NOTES: ReleaseNotesEntry[] = [
  {
    // BL-364 (Gift Box 2026, Icons 567, image names) + BL-365 (verified email
    // refused) + BL-366 (Dependabot batch). Owner said "promote" 2026-12-30;
    // date = promote day (America/Chicago). Text owner-approved 2026-12-30.
    kind: "release",
    key: "2.5.1",
    version: "2.5.1",
    date: "2026-12-30",
    title: "New promos, and a sign-in fix",
    sections: [
      {
        heading: "New",
        items: [
          {
            title: "Promo cards",
            body: "The 2026 Gift Box cards (Moff Gideon, General Veers and Chewbacca) and the Cassian Andor promo from Icons are in, along with five more judge and Weekly Play promos. Thanks to everyone who told us they were missing.",
          },
        ],
      },
      {
        heading: "Fixes",
        items: [
          {
            title: "Verified, but still locked out",
            body: "If you verified your email on another device, the app could keep refusing to add cards for up to an hour. Fixed.",
          },
        ],
      },
      {
        heading: "System upgrades",
        items: [
          {
            title: "Under the hood",
            body: "Security updates and cleanup behind the scenes. Nothing you'll notice.",
          },
        ],
      },
    ],
  },
  {
    // BL-344 (Stashes) + BL-341 (navigation) + BL-349 (Icons 2027 Edition) +
    // BL-209 (stash sharing, with BL-357) + BL-338 (search discoverability) +
    // BL-358 (new-version banner) + BL-359 (feature tour) + BL-360 + BL-354.
    // Owner said "promote to prod" 2026-11-13; date = promote day
    // (America/Chicago). Text owner-approved 2026-11-11 and 2026-11-13 (BL-355).
    kind: "release",
    key: "2.5",
    version: "2.5",
    date: "2026-11-13",
    title: "A place for every card",
    sections: [
      {
        heading: "New",
        items: [
          {
            title: "Stashes",
            body: 'Your cards live in more than one place: a binder, a deck box, a shelf, a friend\'s trade pile. Now the Vault can tell you where. Open any card you own, make a stash ("Red binder", "Trade box", whatever you like) and move copies into it. Whatever isn\'t stashed stays in your Vault.',
          },
          {
            title: "A Stashes page",
            body: "See every stash in one place, look inside any of them with the same filters as your Vault, take copies out, and rename or delete stashes. Deleting a stash puts its cards back in your Vault.",
          },
          {
            title: "Share a stash",
            body: "Send someone a read-only link to just one stash, like your trade binder before trade night. They see what's in that stash and nothing else in your Vault, and you can turn the link off any time.",
          },
          {
            title: "New navigation",
            body: "On desktop the header has a new menu: Vault (Collection and Stashes), Decks (Deck Check) and Updates. On mobile, tap Vault again to reach your stashes. There's room in it for what's coming next.",
          },
          {
            title: "Icons 2027 Edition",
            body: "The new set is in, every printing included. Prices fill in once it's on sale.",
          },
        ],
      },
      {
        heading: "Improvements",
        items: [
          {
            title: "Imports that warn you",
            body: "If an import would change cards you've stashed, you'll see exactly what changes before you confirm.",
          },
        ],
      },
      {
        heading: "System upgrades",
        items: [
          {
            title: "Under the hood",
            body: "Security updates, cleanup and some work to help new players find us. Nothing you'll notice.",
          },
        ],
      },
    ],
  },
  {
    // BL-339 (phone collapse hold) + BL-340 (HSV logos, brand chooser on
    // desktop, tab and home-screen icons) + BL-333 (analytics relay quiet on
    // PostHog failures). Owner said "promote to prod" 2026-11-07; date =
    // promote day (America/Chicago).
    kind: "release",
    key: "2.4",
    version: "2.4",
    date: "2026-11-07",
    title: "A new look up top",
    sections: [
      {
        heading: "New",
        items: [
          {
            title: "We have a logo",
            body: "Hyperspace Vault has its own logo now. You'll see it in the header, on your browser tab, and on your phone's home screen if you've added the app there (remove it from your home screen and add it again to pick up the new icon).",
          },
          {
            title: "Tap the logo",
            body: 'On desktop, clicking the logo (or the line under it) now opens About & Legal and [HSV] Updates, just like on mobile. The separate "Release notes" link is gone. When there\'s something new, the line under the logo glows.',
          },
        ],
      },
      {
        heading: "Improvements",
        items: [
          {
            title: "Scrolling that keeps your place",
            body: "On mobile, the swipe that tucks away your collection panel or a card's picture now stops there, so a quick flick doesn't send you racing down the list. Swipe again to scroll.",
          },
        ],
      },
      {
        heading: "System upgrades",
        items: [
          {
            title: "Under the hood",
            body: "Cleanup and hardening behind the scenes. Nothing you'll notice.",
          },
        ],
      },
    ],
  },
  {
    // Public card pages (App Spec 5.10 / Platform Spec 3.14) + BL-328 (copy /
    // share a card link with its printing) + BL-325 (price as-of date) +
    // BL-326 (epic-action label once, pilots too) + BL-329 (unique mark,
    // bullets and printed line breaks). Owner said "promote it" 2026-11-03;
    // date = promote day (America/Chicago).
    kind: "release",
    key: "2.3",
    version: "2.3",
    date: "2026-11-03",
    title: "Every card gets its own page",
    sections: [
      {
        heading: "New",
        items: [
          {
            title: "Every card has its own page",
            body: "Every card in the game now has its own page on the web, so you can find it from a search. Tap anything on the page and you're straight into the Vault on that card.",
          },
          {
            title: "Share a card",
            body: "There's a new link button on every card (the share button on mobile). It copies a link that opens on the exact printing you're looking at, like Hyperspace, Showcase or Prestige. Text it, post it, drop it in Discord.",
          },
        ],
      },
      {
        heading: "Fixes",
        items: [
          {
            title: "Prices with a date",
            body: "Prices on a card now show the date they're from.",
          },
          {
            title: "Epic Action, Epic Action",
            body: 'Some cards said "Epic Action:" twice, and pilots said "Piloting" twice. Fixed.',
          },
          {
            title: "Card text that matches the card",
            body: "Where a card has the unique symbol or bullet points, the text showed odd codes instead, and line breaks ran together. It now shows the symbol, the bullets and the line breaks as printed.",
          },
        ],
      },
      {
        heading: "System upgrades",
        items: [
          {
            title: "Under the hood",
            body: "Cleanup and hardening behind the scenes. Nothing you'll notice.",
          },
        ],
      },
    ],
  },
  {
    // BL-310 (table columns after an empty filter) + BL-318 / BL-322 (import
    // saved but Vault refresh failed: desktop and phone note; Verify Cards) +
    // BL-322 (formula escaping in every CSV download) + BL-299 / BL-311 (one
    // vault engine for desktop and phone) + BL-316..321 sweep + BL-327 (image
    // scanning moves to CI). Owner said "promote" 2026-11-02; date = promote
    // day (America/Chicago).
    kind: "release",
    key: "2.2.1",
    version: "2.2.1",
    date: "2026-11-02",
    title: "A few loose ends",
    sections: [
      {
        heading: "Fixes",
        items: [
          {
            title: "Missing columns",
            body: "If a search matched nothing, clearing it brought the card table back with only three columns. Fixed.",
          },
          {
            title: "Imports that said they failed",
            body: "An import could save fine and still tell you it failed. Now it tells you it worked, and if your Vault doesn't update right away it says to reload rather than import again. Same on mobile, including Verify Cards.",
          },
        ],
      },
      {
        heading: "System upgrades",
        items: [
          {
            title: "Under the hood",
            body: "Desktop and mobile now run on the same Vault engine, plus cleanup and hardening behind the scenes. Nothing you'll notice.",
          },
        ],
      },
    ],
  },
  {
    // BL-302 (desktop search and filters behave like the phone: card-number
    // search, spaces-only search, 0-match values shown greyed, set-row tap
    // replaces and a second tap clears, App Spec 5.6 / 5.15 / 25.1) + BL-304
    // (only production creates feedback issues) + BL-292..298 (WS-4 code
    // craftsmanship). Owner said "promote" 2026-11-01; date = promote day
    // (America/Chicago).
    kind: "release",
    key: "2.2",
    version: "2.2",
    date: "2026-11-01",
    title: "Search and filters, in step",
    sections: [
      {
        heading: "New",
        items: [
          {
            title: "Same search, every screen",
            body: "Search and filters now behave the same on mobile and desktop, plus a small fix for searches made of only spaces.",
          },
        ],
      },
      {
        heading: "System upgrades",
        items: [
          {
            title: "The boring stuff",
            body: "A round of code cleanup, stronger type checks and more tests behind the scenes. Nothing you'll notice.",
          },
        ],
      },
    ],
  },
  {
    // BL-273 (per-IP limiters keyed on a client-forgeable X-Forwarded-For
    // entry; trusted-proxy resolver, Platform Spec 3.5 / 5.4) + BL-275 idea 1
    // (robots.txt, sitemap, Search Console) + BL-279 WS-3 (journeys, platform
    // assertions, promote gate and post-promote check, release train; the
    // first release through the gate). Owner said "promote" 2026-10-28; date =
    // promote day (America/Chicago).
    kind: "release",
    key: "2.1.2",
    version: "2.1.2",
    date: "2026-10-28",
    title: "Tightening the bolts",
    sections: [
      {
        heading: "Fixes",
        items: [
          {
            title: "A rate-limit loophole, closed",
            body: "On the feedback form and shared-vault pages, a caller could pick its own rate-limit bucket by forging a request header, which made abuse cheaper than it should have been. No one's data was ever exposed. The limiter now keys on the real address.",
          },
        ],
      },
      {
        heading: "System upgrades",
        items: [
          {
            title: "Releases now check themselves",
            body: "Before anything reaches you, a set of automated user journeys (sign up, add a card, see a price, share, import and export) and platform checks run against a test copy of the site, and run again right after the release lands. If anything looks wrong the release stops or we get paged.",
          },
          {
            title: "Findable",
            body: "The site now has a robots.txt and a sitemap and is registered with Google Search Console.",
          },
          {
            title: "The boring stuff",
            body: "Database and CI housekeeping behind the scenes. Nothing you'll notice.",
          },
        ],
      },
    ],
  },
  {
    // BL-276 (low-price outlier rule: a low >= 10x market is served as the
    // market price, App Spec 16.4) + BL-277 (Dependabot batch, late October
    // 2026: Pillow 13, dompurify 3.4.17, vitest 4.1.12 and riders). Owner
    // said "promote it" 2026-10-25; date = promote day (America/Chicago).
    kind: "release",
    key: "2.1.1",
    version: "2.1.1",
    date: "2026-10-25",
    title: "Low prices that make sense",
    sections: [
      {
        heading: "Fixes",
        items: [
          {
            title: "No more $9,999 commons",
            body: "If you switched your collection value to Low, one card could blow up the total: a single TCGplayer seller had a common listed at $9,999, and Low took the cheapest listing at face value. Now, when a card's cheapest listing is ten times its market price or more, we use the market price instead.",
          },
        ],
      },
      {
        heading: "System upgrades",
        items: [
          {
            title: "The boring stuff",
            body: "Routine housekeeping behind the scenes. Nothing you'll notice.",
          },
        ],
      },
    ],
  },
  {
    // BL-270 (keypad keeps its size + fold tab, ADR-0032), BL-268 (batch
    // clears fully after add), BL-265 (SQLAlchemy 2.1, firebase 13) and
    // BL-267 (Dependabot batch). Owner-approved copy 2026-10-17 (draft:
    // planning/ReleaseNotes_v2.1_Draft_2026-10-17.md); date finalized at
    // promote time per the release-notes ritual.
    kind: "release",
    key: "2.1",
    version: "2.1",
    // Promote day (America/Chicago), finalised by the v2.1 release PR.
    date: "2026-10-19",
    title: "A steadier keypad",
    sections: [
      {
        heading: "Improvements",
        items: [
          {
            title: "Keypad stays put",
            body: "The number keys no longer shrink when a card comes up. If the card details don't fit, scroll them, or tap the small tab on top of the keypad to shorten the keys. Tap it again to bring them back.",
          },
          {
            title: "Batches clear completely",
            body: "After you add cards to your vault, the whole batch clears, including any cards that weren't added.",
          },
        ],
      },
      {
        heading: "System upgrades",
        items: [
          {
            title: "The boring stuff",
            body: "Routine housekeeping behind the scenes. Nothing you'll notice.",
          },
        ],
      },
    ],
  },
  {
    // BL-263 + BL-212 (+ BL-266 rider). Owner copy 2026-10-15; date
    // finalized at promote time per the release-notes ritual.
    kind: "release",
    key: "2.0.1",
    version: "2.0.1",
    date: "2026-10-17",
    title: "No more stuck Loading…",
    sections: [
      {
        heading: "Fixes",
        items: [
          {
            title: "Stuck on Loading…",
            body: "There were a few situations where the screen would get stuck at Loading… until you refreshed. We got rid of that.",
          },
        ],
      },
      {
        heading: "System upgrades",
        items: [
          {
            title: "The boring stuff",
            body: "Routine housekeeping behind the scenes. Nothing you'll notice.",
          },
        ],
      },
    ],
  },
  {
    kind: "release",
    // BL-190 mobile 2.0: phone layout (App Spec §25) + camera scanning
    // (§24), the owner finish rounds BL-257/258/259/262 and BL-245
    // sw-unlimited-db Homeworlds import. Owner-approved copy 2026-10-13
    // (draft: planning/ReleaseNotes_v2.0_Draft_2026-10-13.md); date
    // finalized at promote time per the release-notes ritual.
    key: "2.0",
    version: "2.0",
    date: "2026-10-14",
    title: "Your Vault, in your pocket",
    sections: [
      {
        heading: "A phone app, not a shrunken website",
        items: [
          {
            title: "Open it on your phone",
            body: "Same site, same account, nothing to install. Open hyperspacevault.com on a phone and you get an app laid out for one hand: big tap targets, no sideways scrolling, nothing popping up over the thing you were reading. Open it on a laptop and nothing changed.",
          },
          {
            title: "Everything came along",
            body: "The Vault with its filters, sort, search, gallery view, playset progress, prices and totals. Card details. Your sets. Sharing, imports and exports, settings, your account. Nothing is desktop-only anymore.",
          },
          {
            title: "Shared Vaults, held up at the table",
            body: "A share link opens as the phone app for whoever you send it to. Show someone your binder at the LGS without handing them your phone.",
          },
        ],
      },
      {
        heading: "Point your phone at a card",
        items: [
          {
            title: "The camera reads the strip",
            body: "Flip the add tool to camera mode and aim at the bottom corner of a card. HSV reads the little SET • EN 123/264 line, matches it against the catalog and shows you the card: art, name, printing, how many you own. It reads text, not art, so promos, Hyperspace and foils all work as long as the strip is printed.",
          },
          {
            title: "Nothing leaves your phone",
            body: "The reading happens on the device. No frames are uploaded, nothing is stored. I am not building a database of your kitchen table.",
          },
          {
            title: "You decide, it counts",
            body: "A recognized card waits for Add to batch or Wrong card. Nothing is counted until you say so, and the batch goes through the same verify-and-commit step the keypad uses.",
          },
          {
            title: "Fast add, for the box (or case)",
            body: "Flip the toggle and a clean read adds one copy of the printing it saw, holds for a second so it cannot double-count, then looks for the next card. Deal them past the camera.",
          },
          {
            title: "It asks when it genuinely cannot tell",
            body: "Early-set cards where foil and non-foil share a number, tournament stamps that share a strip: the camera stops and asks which one, exactly as the keypad does. It never guesses.",
          },
          {
            title: "Blurry? Too far?",
            body: 'A small meter says "move closer" or "move back" instead of failing quietly. If a card still won\'t read, the keypad is one tap away, pre-filled with whatever the camera did get.',
          },
          {
            title: "Align guide",
            body: "Two sliders behind the \"Align guide\" button nudge the frame if your phone's camera sits differently from mine. You probably won't need them.",
          },
        ],
      },
      {
        heading: "Straight from your feedback",
        items: [
          {
            title: "Newest sets first",
            body: "Every set list — your vault, filters, set pickers, precon decks and exports — now starts with the latest release and works back to Spark of Rebellion. Intro Battle: Hoth and Twin Suns stay at the end.",
          },
          {
            title: "Showcase, on its own",
            body: "Showcase is back in the finish scope picker, so you can see your Showcase leaders, their counts and their value by themselves.",
          },
          {
            title: "sw-unlimited-db Homeworlds exports import cleanly",
            body: "Every Homeworlds row now comes in, in every printing.",
          },
        ],
      },
      {
        heading: "The fine print",
        items: [
          {
            title: "Hold it upright",
            body: "The phone app is portrait only. Turn your phone sideways and it asks you to turn it back rather than handing you the desktop layout, which never fit a phone.",
          },
          {
            title: "Android: you are my test team",
            body: "Built and tested on an iPhone. It should work in Chrome on Android, since it is all standard browser camera plumbing, but I have not held one. Tell me what happens.",
          },
        ],
      },
      {
        heading: "System upgrades",
        items: [
          {
            title: "The boring stuff",
            body: "A pile of test and release-pipeline hardening so the phone app cannot ship broken without the robots noticing, and the usual round of security updates to the build tooling.",
          },
        ],
      },
    ],
  },
  {
    kind: "release",
    // BL-240 SWUDB/HoloScan import maps for HMW + Weekly Play (PR #192) and
    // BL-242 Dependabot October batch (PR #194). Owner-approved copy
    // 2026-10-08; date finalized at promote time per the release-notes
    // ritual.
    key: "1.5.1",
    version: "1.5.1",
    date: "2026-10-08",
    title: "Bring your Homeworlds in",
    sections: [
      {
        heading: "Imports catch up",
        items: [
          {
            title: "Homeworlds imports from SWUDB and HoloScan",
            body: "If you keep your collection in SWUDB, or scan with HoloScan and export its SWUDB-style file, Homeworlds now comes in with everything else. Every printing, every row. Until now those rows were bounced as a set we didn't recognize, which was our gap, not yours.",
          },
          {
            title: "Weekly Play promos import too",
            body: "Weekly Play cards from Legends of the Force, Secrets of Power, A Lawless Time, Ashes of the Empire and Homeworlds now import, foil or not, along with the Costco exclusives and the 2025 Gift Box pair.",
          },
          {
            title: "Clearer problem rows",
            body: "When a file carries a set code we don't know yet, the import report now says exactly that and asks you to tell us, instead of claiming the set isn't in the Vault.",
          },
        ],
      },
      {
        heading: "System upgrades",
        items: [
          {
            title: "The boring stuff",
            body: "Routine security updates across our build tooling and a couple of libraries the app itself uses. Nothing you'll notice, which is the point.",
          },
        ],
      },
    ],
  },
  {
    kind: "release",
    // BL-239 Homeworlds set onboarding + 2026-10-02 catalog refresh
    // (owner-approved copy 2026-10-02). Date finalized at promote time per
    // the release-notes ritual.
    key: "1.5",
    version: "1.5",
    date: "2026-10-02",
    title: "Homeworlds",
    sections: [
      {
        heading: "A new set lands",
        items: [
          {
            title: "Homeworlds is in the Vault",
            body: "Just in time for prerelease weekend: all 272 cards plus tokens, in every printing — Standard, Hyperspace, Hyperspace Foil, Showcase leaders, and the three Prestige finishes. 954 printings in all, with its own logo, starfield and spot in every set picker. Log your prerelease pulls the night you open them.",
          },
          {
            title: "Weekly Play and the next promo wave",
            body: "Homeworlds Weekly Play is in (20 cards, regular and foil), along with the first Homeworlds tournament promos: Store Showdown and Planetary Qualifier printings of Mace Windu, Emperor Palpatine, Fett's Firespray and Qui-Gon Jinn — participation through Champion.",
          },
          {
            title: "Spotlight Decks, one pick",
            body: "Both Homeworlds Spotlight Decks — Chewbacca and Grand Moff Tarkin — are in Add Cards' Precon Deck picker. Choose one and the whole 52-card deck drops into your Vault, reprints from earlier sets included.",
          },
          {
            title: "The Costco exclusives",
            body: "The two Costco Exclusive printings — Leia Organa and Han Solo — now have a home under Other promos.",
          },
        ],
      },
      {
        heading: "System upgrades",
        items: [
          {
            title: "The boring stuff",
            body: "Routine security updates to our build tooling, and one long-orphaned convention promo (Zam Wesell, you know who you are) finally joined its proper card.",
          },
        ],
      },
    ],
  },
  {
    kind: "release",
    // BL-236 pool_pre_ping hotfix (owner-approved copy 2026-09-03).
    key: "1.4.3",
    version: "1.4.3",
    date: "2026-09-03",
    title: "Steadier sessions",
    sections: [
      {
        heading: "System upgrades",
        items: [
          {
            title: "The boring stuff",
            body: "Fixed a rare glitch where an action could briefly fail with an error during a long session. The app now checks its database connections before using them, so those hiccups quietly heal themselves instead of interrupting you.",
          },
        ],
      },
    ],
  },
  {
    kind: "release",
    // BL-235 analytics patch (owner-approved copy 2026-08-27, "to guide
    // improvements" lead per owner direction). Date finalized at promote
    // time per the release-notes ritual.
    key: "1.4.2",
    version: "1.4.2",
    date: "2026-08-27",
    title: "Guided by real use",
    sections: [
      {
        heading: "Improving with you",
        items: [
          {
            title: "Anonymous usage analytics — with an off switch",
            body: "To guide improvements, the app now collects anonymous usage data — which features get used, and where people get stuck. It's never linked to your account, everything you type is masked out, and you can turn it off any time in Settings under Usage Analytics. Full details in About & Legal. No ads, no advertising trackers, and nothing is ever sold.",
          },
        ],
      },
      {
        heading: "System upgrades",
        items: [
          {
            title: "The boring stuff",
            body: "The usage data travels through our own servers — no third-party scripts loading from tracker domains — and the privacy write-up was updated to match.",
          },
        ],
      },
    ],
  },
  {
    kind: "release",
    // BL-232 hardening patch (security review of the v1.4 surfaces). Date
    // finalized at promote time per the release-notes ritual.
    key: "1.4.1",
    version: "1.4.1",
    date: "2026-08-17",
    title: "Share links, extra private",
    sections: [
      {
        heading: "Privacy hardening",
        items: [
          {
            title: "Your share links stay yours",
            body: "We ran a full security review of the new sharing feature. Verdict: solid — no way in, no way to guess a link, viewers see exactly what we said they would. We tightened the edges anyway: share links are now invisible to search engines, and a link's secret no longer appears anywhere in our server logs. Rotate or revoke still kills a link instantly.",
          },
        ],
      },
      {
        heading: "System upgrades",
        items: [
          {
            title: "The boring stuff",
            body: "Tighter permissions in the build pipeline and a new guard rail that keeps future code honest about how it puts text on your screen.",
          },
        ],
      },
    ],
  },
  {
    kind: "release",
    // v1.4: sharing + the feedback batch. Date finalized at promote time
    // per the release-notes ritual (owner-approved copy 2026-08-16; NO
    // Safari sign-in item by owner decision — BL-212 unresolved/deferred).
    key: "1.4",
    version: "1.4",
    date: "2026-08-16",
    title: "Your Vault, shareable",
    sections: [
      {
        heading: "Show it off",
        items: [
          {
            title: "Share your Vault with a link",
            body: "The new Share control mints a private link to your collection. Anyone who has it sees the real thing — the full Vault, filters, sorting, gallery, prices, completion — look, don't touch, no account needed on their end. Rename the link, rotate it, or revoke it anytime; a rotated or revoked link dies instantly.",
          },
          {
            title: "What viewers see",
            body: "Your cards and your numbers, none of your account. Viewers can't change anything, and your email and settings never leave home.",
          },
        ],
      },
      {
        heading: "Straight from your feedback",
        items: [
          {
            title: "Sort by what matters",
            body: "Click a column header to sort: value (following your MARKET/LOW and UNIT/COLLECTION choices live), name, rarity, cost, power, HP, playset progress, and more. Sets never interleave — # and Set sorts keep each set together, the way your binder does. Click # to get the classic order back.",
          },
          {
            title: "Find your tradeables",
            body: 'A new "Over keep limit" filter shows every card you hold past your cap — your trade pile, one click. Chasing a specific finish? It follows the playset finish filter like its siblings.',
          },
          {
            title: "The + button keeps up",
            body: "Click as fast as you like; the count keeps pace and the server catches up behind you. Big Add Cards batches commit in a fraction of the time, too.",
          },
          {
            title: "The table fits your screen",
            body: "Three table widths — Compact, Standard, Full — and the Vault picks the widest one that fits your window, live. A new control next to Table/Gallery lets you override it. Narrow screens: no more sideways scrolling.",
          },
        ],
      },
      {
        heading: "The gallery grew up",
        items: [
          {
            title: "A real header",
            body: "The gallery now has the table's header: every sortable column, the playset finish filter, and (while sorting by value) the MARKET/LOW and UNIT/COLLECTION switches — with the same amber bracket when a finish is engaged.",
          },
          {
            title: "Smarter card plates",
            body: 'The pips under each card follow your finish filter (amber building, green complete), a completed plate lights its outline, and the copy count dropped the "/3" — you know what a playset is.',
          },
        ],
      },
      {
        heading: "One set selection, one language",
        items: [
          {
            title: "Set picks, unified",
            body: "Clicking a set in the completion panel's breakdowns and picking a set in the sidebar filter are now the same selection — no more two lists that could disagree.",
          },
          {
            title: "The Totals switch",
            body: "The completion boxes' scope control is now a proper switch (FILTERED / ALL) beside Collection value; when it reads FILTERED, it and the four boxes carry the amber narrowed signal.",
          },
          {
            title: 'Amber means "narrowed," everywhere',
            body: "The filter count badge went amber to match, and the header's version and fan-project links now share the buttons' blue hover glow.",
          },
        ],
      },
      {
        heading: "The catalog keeps up",
        items: [
          {
            title: "The 2026 promo wave is in",
            body: "134 new tournament promo printings across 82 cards: Galactic Championship, Sector and Planetary Qualifiers, Store Showdown — participation promos, prize walls, top-cut stamps, judge promos. If you earned it at an event this year, you can log it now.",
          },
        ],
      },
      {
        heading: "System upgrades",
        items: [
          {
            title: "The boring stuff",
            body: "The release pipeline now mechanically refuses to ship without an entry on this very page (you'll never wonder what changed), and releases mirror to GitHub for the changelog-inclined.",
          },
        ],
      },
    ],
  },
  {
    kind: "release",
    // BL-203 hotfix patch. Date finalized at promote time per the
    // release-notes ritual.
    key: "1.3.1",
    version: "1.3.1",
    date: "2026-08-11",
    title: "Big collections welcome",
    sections: [
      {
        heading: "Fixed",
        items: [
          {
            title: "Large imports no longer fail",
            body: "If you tried to import a collection with more than about 1,500 different cards, the import failed with an error — every time, every format, and retrying didn't help. That was our ceiling, not your file's. It's gone: imports of any size now go through, whether it's a HyperspaceVault export, a SWUDB export, or an SW-Unlimited-DB spreadsheet. If this bit you: sorry, and the exact same file will work now — no changes needed on your end.",
          },
        ],
      },
    ],
  },
  {
    kind: "release",
    // Owner renumber 2026-08-02: the post-announcement shipments (user caps,
    // Weekly Play pricing) do NOT get their own version -- they roll into
    // this release's notes instead. Date finalized 2026-08-07 at promote
    // time per the release-notes ritual (was the 2026-08-02 placeholder).
    key: "1.3",
    version: "1.3",
    date: "2026-08-07",
    title: "Imports and Reddit feedback",
    sections: [
      {
        heading: "What's new — literally",
        items: [
          {
            title: "[HSV] Updates & release notes",
            body: "The app now tells you what's new. An [HSV] Updates tab appears up top when there's news and steps aside once you've read it — and the version number in the corner reopens these notes anytime.",
          },
        ],
      },
      {
        heading: "Bring your collection with you",
        items: [
          {
            title: "Import straight from SWUDB",
            body: "Upload your SWUDB collection export as-is — no conversion, no AI middleman, no reformatting. The preview shows exactly what resolved (and calls out anything that needs your eye) before a single card changes.",
          },
          {
            title: "Import from SW-Unlimited-DB too",
            body: "Their spreadsheet export drops right in, same deal: upload the .xlsx, review the preview, done. And imports only ever add what your file claims — they never quietly remove anything.",
          },
          {
            title: "A preview that speaks collector",
            body: "When a row can't be matched, the preview now explains why in plain words — what went wrong up top in red, what to do about it right below — and lists the actual printings it might be: set, number, and name, not machine IDs. Problem rows and resolved rows each get their own clean table with the totals bar highlighting whichever you're viewing, and cards that share a number with tokens or promo printings now resolve to the card you actually meant.",
          },
        ],
      },
      {
        heading: "Straight from your feedback",
        items: [
          {
            title: "Keep-limits, your number",
            body: "The playset keep-limit is now yours to set. Settings has a new Keep-limits section with steppers for Leaders & Bases and for everything else (up to 999 — hoarders welcome), alongside the existing hard cap / soft cap / no limits enforcement. Collecting four-of for Twin Suns flexibility? Set it and forget it.",
          },
          {
            title: "Chase one finish, everywhere",
            body: "Tracking playsets against a specific finish? Open the playset finish filter — the dropdown on the Playset column header — and pick your finish; the whole Vault then follows it: card numbers and sort order switch to that finish's own numbers (exactly like your binder), the card popup opens on that printing, the ownership filters answer for that finish alone — \"cards I don't own\" means that finish, not any copy — and the amber highlights show you exactly what's adjusted.",
          },
          {
            title: "Add Cards knows the probable printing",
            body: "Early-set cards that share a number between foil and non-foil no longer stop to ask. The finish defaults to the likely one, highlighted so you can double-check — just hit Enter and keep going.",
          },
          {
            title: "Arrow through the printings",
            body: "In the card detail, up and down arrows now cycle through a card's printings — and left/right still walks the list. Hands never leave the keyboard.",
          },
          {
            title: "Gallery clicks keep your finish",
            body: "Filtering the gallery to a specific finish? Clicking a card now opens its detail on the exact printing you were looking at — not the standard art you'd then have to click away from.",
          },
          {
            title: "No more mystery waiting",
            body: "Big imports and batch adds now tell you what's happening while they work — how many cards are being applied, and when your Vault is refreshing — with a little aspect-glyph animation to keep you company.",
          },
        ],
      },
      {
        heading: "Prices",
        items: [
          {
            title: "Weekly Play prices, all the way back",
            body: "63 Weekly Play promos from the SOR/SHD/TWI era weren't getting prices. Now they are. Every Weekly Play printing across every set shows its market and low price.",
          },
          {
            title: "Deep price history, incoming",
            body: "Full price history for every priced printing — reaching back to March 2024, millions of data points — is curated and ready to load. Loading it needs about 30 minutes of system maintenance, which we'll schedule soon and announce right here. When it lands, your price-history panels go from weeks of memory to years.",
          },
        ],
      },
      {
        heading: "System upgrades",
        items: [
          {
            title: "The boring stuff",
            body: "Behind-the-scenes resilience work. Your collection is very thoroughly backed up.",
          },
        ],
      },
    ],
  },
  {
    kind: "release",
    key: "1.2",
    version: "1.2",
    date: "2026-07-31",
    title: "The Public Launch",
    sections: [
      {
        heading: "A new name, in the open",
        items: [
          {
            title: "HyperspaceVault, properly",
            body: "The app now wears its name: new wordmark, new title, one identity everywhere.",
          },
          {
            title: "Open source",
            body: 'The project\'s full source code is public on GitHub. Point your favorite LLM at it and ask "is this thing any good?"',
          },
        ],
      },
      {
        heading: "Prices & collection value",
        items: [
          {
            title: "Card prices everywhere",
            body: "Every printing shows current market and low prices (TCGplayer data, refreshed daily).",
          },
          {
            title: "Prices with a memory",
            body: "A price-history panel on every card detail, with real history reaching back over two years. Other trackers tell you what a card costs today; this one shows you where it's been.",
          },
          {
            title: "The chase finishes, priced",
            body: "Prestige, Showcase, and Weekly Play printings joined the pricing engine (coverage jumped from 83% to 93% of the catalog).",
          },
          {
            title: "Value column & Collection Value",
            body: "See each card's value right in the table with a UNIT/COLLECTION toggle and a MARKET/LOW switch, and the completion panel now shows what your whole collection is worth — overall, per set, or filtered.",
          },
        ],
      },
      {
        heading: "Deck Check",
        items: [
          {
            title: "Paste any decklist",
            body: "SWUDB .json or a URL from supported sites — instantly see what you own vs. what you're missing: three ownership scopes, full card lists, and the total cost of the gap.",
          },
          {
            title: "Buy the gap in one click",
            body: "Load your missing cards straight into a TCGplayer Mass Entry cart.",
          },
        ],
      },
      {
        heading: "Collection management",
        items: [
          {
            title: "Import & Export",
            body: "Your whole collection as a portable file. Export anytime; import back with a guided preview-then-commit flow. Your data is never locked in.",
          },
          {
            title: "Precon bulk add",
            body: "Add every card from any of the 22 preconstructed decks (starters, spotlight decks, Twin Suns) in one action.",
          },
          {
            title: "Playset tracking, your way",
            body: "The Playset cell shows your total count with a per-finish hover breakdown, and a header control lets collectors track playset progress against a specific finish (Hyperspace-only playsets, anyone?).",
          },
        ],
      },
      {
        heading: "A refreshed Vault",
        items: [
          {
            title: '"Inventory" is now the Vault',
            body: "Sharper name for the same home base.",
          },
          {
            title: "Rarity symbols",
            body: "The printed rarity glyph plus a color-coded label, in the table and the card popup.",
          },
          {
            title: "Filters, overhauled",
            body: "The completion panel's set blocks now filter the list, a three-way scope toggle controls what the panel counts, and the filter panel docks properly on smaller windows. Reset actually resets everything.",
          },
          {
            title: "New set & precon pickers",
            body: "Logo-rail dropdowns in canonical release order; precon rows preview the deck's leaders and base.",
          },
          {
            title: "Finish filter, tiered",
            body: "Tournament foils grouped and collapsible, foil/non-foil pairs fused onto one row. Far less scrolling.",
          },
          {
            title: "Prev/next in the card popup",
            body: "Arrow through your filtered list without closing the card.",
          },
          {
            title: "Polish everywhere",
            body: "A rotating set starfield in the header, smoother leader flips, richer Add Cards headers, and dozens of small fixes.",
          },
        ],
      },
      {
        heading: "System upgrades",
        items: [
          {
            title: "The boring stuff",
            body: "Security hardening, faster catalog loads, smarter rate limits, and a round of price-accuracy fixes — the stuff that keeps the fun stuff standing.",
          },
        ],
      },
    ],
  },
  {
    kind: "release",
    key: "1.1",
    version: "1.1",
    date: "2026-07-20",
    title: "A New Home",
    sections: [
      {
        items: [
          {
            title: "hyperspacevault.com",
            body: "The app moved to its own front door, with the old address redirecting forever. Update your bookmarks anyway.",
          },
          {
            title: "Sign in with Google",
            body: "One click, and existing email accounts with the same address link automatically.",
          },
          {
            title: "Account emails, from the source",
            body: "Verification and reset emails now come from noreply@hyperspacevault.com.",
          },
          {
            title: "Sharper cards table",
            body: "The whole name cell is clickable, empty stat badges no longer render as zeros, and leader cards flip naturally.",
          },
          {
            title: "Finish filter, first pass at taming it",
            body: "58 finish values collapsed into grouped, expandable rows.",
          },
          {
            title: "System upgrades",
            body: 'Invisible engine work that made everything in v1.2 possible (if you ever wondered what "laying groundwork" looks like: this).',
          },
        ],
      },
    ],
  },
  {
    kind: "release",
    key: "1.0",
    version: "1.0",
    date: "2026-07-14",
    title: "Initial Release",
    sections: [
      {
        heading: "The catalog",
        items: [
          {
            title: "Every Star Wars: Unlimited card",
            body: "9,000+ printings across 28 sets and promo releases, browsable by anyone without an account.",
          },
          {
            title: "Two ways to browse",
            body: "A fast full-catalog table and a card-image Gallery with finish-aware artwork and per-finish ownership on hover.",
          },
          {
            title: "Card detail view",
            body: "Every printing of a card with quantities, plus leader card flip.",
          },
        ],
      },
      {
        heading: "Your collection",
        items: [
          {
            title: "Track exact printings",
            body: "Quantities recorded per set, stamp, and finish, with reprints and parallel printings resolved automatically.",
          },
          {
            title: "Add Cards flow built for speed",
            body: "Type-ahead resolver that only asks for what's ambiguous (set, stamp, finish), batch entry, live card image preview.",
          },
          {
            title: "Playset progress",
            body: "See at a glance which cards are at a full playset.",
          },
          {
            title: "Keep limits",
            body: "Three per variant, enforced your way: hard cap, soft cap, or no limits.",
          },
        ],
      },
      {
        heading: "Finding cards",
        items: [
          {
            title: "Faceted filters",
            body: "Set, aspect (with Any/Within/Exact matching), rarity, type, cost, power, HP, trait, keyword, arena, finish — every filter narrows to what's actually available.",
          },
          {
            title: "Ownership filters",
            body: "Only cards you own, or only cards you're missing.",
          },
        ],
      },
      {
        heading: "Accounts",
        items: [
          {
            title: "Email sign-up with verification",
            body: "Plus password reset, change password, and full account deletion (your data, purged on request).",
          },
        ],
      },
      {
        heading: "The look",
        items: [
          {
            title: "SWU-themed identity",
            body: "Starfield header, console-styled stat badges and panels, themed scrollbars, and a feedback button that goes straight to the maintainer.",
          },
        ],
      },
    ],
  },
];
