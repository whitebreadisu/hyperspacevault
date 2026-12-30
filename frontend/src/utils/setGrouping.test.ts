import { describe, it, expect } from "vitest";
import {
  SET_CANONICAL,
  SET_SECONDARY,
  BASE_SET_ORDER,
  EXCLUSIVE_SUBGROUPS,
  weeklyPlayCodeFor,
  isCanonicalSet,
  isSecondaryBaseSet,
  isBaseSetCode,
  setSortRank,
  findSet,
  baseOnlyGroups,
  allSetsGroups,
  headerLogoCodesFor,
} from "./setGrouping";
import type { CardSet } from "../api/sets";

// BL-164 (Set_Grouping_Context_2026-07-26.md): the grouping/ordering model
// locked app-wide -- structure, membership, order, and labels are FIXED per
// the doc's own closing section, so these tests pin the module's constants
// and derivation functions against the doc's worked examples rather than
// re-deriving anything from live catalog data.

function makeSet(code: string, overrides: Partial<CardSet> = {}): CardSet {
  return {
    id: code.length,
    code,
    name: `${code} Name`,
    is_base_set: SET_CANONICAL.includes(code) || SET_SECONDARY.includes(code),
    release_date: null,
    ...overrides,
  };
}

describe("setGrouping constants", () => {
  // PORT (BL-258): same 9-set membership, now the newest-first display order.
  it("SET_CANONICAL is the 9-set display order HMW..SOR (newest first)", () => {
    expect(SET_CANONICAL).toEqual(["HMW", "ASH", "LAW", "SEC", "LOF", "JTL", "TWI", "SHD", "SOR"]);
  });

  // PORT (BL-349): IC27 joins the secondary block, appended in release order.
  it("SET_SECONDARY is IBH, TS26, then IC27 (release order)", () => {
    expect(SET_SECONDARY).toEqual(["IBH", "TS26", "IC27"]);
  });

  it("BASE_SET_ORDER concatenates canonical then secondary -- every base set", () => {
    expect(BASE_SET_ORDER).toHaveLength(12);
    expect(BASE_SET_ORDER).toEqual([...SET_CANONICAL, ...SET_SECONDARY]);
  });

  it("EXCLUSIVE_SUBGROUPS matches the doc's four labeled subgroups in order", () => {
    expect(EXCLUSIVE_SUBGROUPS.map((g) => g.label)).toEqual([
      "Convention Exclusives",
      "Judge Program",
      "Promos",
      "Other promos",
    ]);
    expect(EXCLUSIVE_SUBGROUPS[0].codes).toEqual(["C24", "C25", "C26"]);
    expect(EXCLUSIVE_SUBGROUPS[3].codes).toEqual(["G25", "G26", "MV26", "GG", "CST"]);
  });

  it("weeklyPlayCodeFor appends P to the base code", () => {
    expect(weeklyPlayCodeFor("SOR")).toBe("SORP");
    expect(weeklyPlayCodeFor("ASH")).toBe("ASHP");
  });

  it("isCanonicalSet / isSecondaryBaseSet / isBaseSetCode classify correctly", () => {
    expect(isCanonicalSet("SOR")).toBe(true);
    expect(isCanonicalSet("TS26")).toBe(false);
    expect(isSecondaryBaseSet("TS26")).toBe(true);
    expect(isSecondaryBaseSet("SOR")).toBe(false);
    expect(isBaseSetCode("SOR")).toBe(true);
    expect(isBaseSetCode("TS26")).toBe(true);
    // MV26 anchors only to ASH but is still an Exclusive -- categorical
    // membership, not derived from anchoring (Set_Grouping_Context §"Rules").
    expect(isBaseSetCode("MV26")).toBe(false);
  });
});

describe("setSortRank", () => {
  it("orders canonical before secondary before everything else", () => {
    const ranks = ["ASH", "IBH", "TS26", "SOR", "C24"].map((c) => [c, setSortRank(c)] as const);
    const sorted = [...ranks].sort((a, b) => a[1] - b[1]).map(([c]) => c);
    expect(sorted).toEqual(["ASH", "SOR", "IBH", "TS26", "C24"]); // PORT (BL-258)
  });

  // PORT (BL-258): inside the canonical block the newer set ranks first.
  it("ranks within canonical newest first; secondary keeps IBH then TS26", () => {
    expect(setSortRank("SHD")).toBeLessThan(setSortRank("SOR"));
    expect(setSortRank("ASH")).toBeLessThan(setSortRank("IBH"));
    expect(setSortRank("IBH")).toBeLessThan(setSortRank("TS26"));
  });
});

describe("findSet", () => {
  it("finds a present set and returns null for an absent one", () => {
    const sets = [makeSet("SOR")];
    expect(findSet(sets, "SOR")?.code).toBe("SOR");
    expect(findSet(sets, "TS26")).toBeNull();
  });
});

describe("baseOnlyGroups (View 1 -- base sets only)", () => {
  it("returns one rail group per present base set, canonical block then secondary block", () => {
    const sets = [...SET_CANONICAL, ...SET_SECONDARY].map((c) => makeSet(c));
    const { canonical, secondary } = baseOnlyGroups(sets);
    expect(canonical.map((g) => g.key)).toEqual(SET_CANONICAL);
    expect(secondary.map((g) => g.key)).toEqual(SET_SECONDARY);
    // Every group is a single-member rail cell keyed to its own logo -- no
    // Weekly Play row in the base-only view.
    for (const g of [...canonical, ...secondary]) {
      expect(g.logoCode).toBe(g.key);
      expect(g.label).toBeNull();
      expect(g.memberCodes).toEqual([g.key]);
    }
  });

  it("omits sets absent from the fetched list rather than rendering a broken group", () => {
    const sets = [makeSet("SOR"), makeSet("SHD")];
    const { canonical, secondary } = baseOnlyGroups(sets);
    expect(canonical.map((g) => g.key)).toEqual(["SHD", "SOR"]); // PORT (BL-258)
    expect(secondary).toEqual([]);
  });
});

describe("allSetsGroups (View 2 -- Show all sets)", () => {
  it("bundles a base set with its Weekly Play companion, base row first", () => {
    const sets = [makeSet("SOR"), makeSet("SORP", { is_base_set: false })];
    const { baseGroups } = allSetsGroups(sets);
    expect(baseGroups).toHaveLength(1);
    expect(baseGroups[0].memberCodes).toEqual(["SOR", "SORP"]);
  });

  it("a base set with no present Weekly Play companion is a single-row group", () => {
    const sets = [makeSet("TS26")];
    const { baseGroups } = allSetsGroups(sets);
    expect(baseGroups).toHaveLength(1);
    expect(baseGroups[0].memberCodes).toEqual(["TS26"]);
  });

  it("base groups appear canonical-then-secondary, canonical newest first", () => {
    const sets = [makeSet("TS26"), makeSet("SHD"), makeSet("SOR"), makeSet("IBH")];
    const { baseGroups } = allSetsGroups(sets);
    expect(baseGroups.map((g) => g.key)).toEqual(["SHD", "SOR", "IBH", "TS26"]); // PORT (BL-258)
  });

  it("only renders Exclusives subgroups that have at least one present member", () => {
    const sets = [makeSet("C24", { is_base_set: false }), makeSet("C25", { is_base_set: false })];
    const { exclusiveGroups } = allSetsGroups(sets);
    expect(exclusiveGroups).toHaveLength(1);
    expect(exclusiveGroups[0].label).toBe("Convention Exclusives");
    expect(exclusiveGroups[0].logoCode).toBeNull();
    expect(exclusiveGroups[0].memberCodes).toEqual(["C24", "C25"]);
  });

  it("omits every Exclusives subgroup when no exclusive sets are present", () => {
    const sets = [makeSet("SOR")];
    const { exclusiveGroups } = allSetsGroups(sets);
    expect(exclusiveGroups).toEqual([]);
  });

  it("full roster: base groups then Exclusives subgroups, in the doc's fixed order", () => {
    const sets = [
      ...BASE_SET_ORDER.map((c) => makeSet(c)),
      makeSet("SORP", { is_base_set: false }),
      makeSet("J24", { is_base_set: false }),
      makeSet("J25", { is_base_set: false }),
      makeSet("P25", { is_base_set: false }),
      makeSet("MV26", { is_base_set: false }),
    ];
    const { baseGroups, exclusiveGroups } = allSetsGroups(sets);
    expect(baseGroups.map((g) => g.key)).toEqual(BASE_SET_ORDER);
    // PORT (BL-258): SOR is now the last main-block group (before IBH, TS26).
    expect(baseGroups[8].memberCodes).toEqual(["SOR", "SORP"]);
    expect(exclusiveGroups.map((g) => g.label)).toEqual([
      "Judge Program",
      "Promos",
      "Other promos",
    ]);
    expect(exclusiveGroups[0].memberCodes).toEqual(["J24", "J25"]);
    expect(exclusiveGroups[1].memberCodes).toEqual(["P25"]);
    expect(exclusiveGroups[2].memberCodes).toEqual(["MV26"]);
  });
});

describe("headerLogoCodesFor (Add Cards locked-header base-set logos)", () => {
  const card = (set_code: string, source_set_code: string) => ({ set_code, source_set_code });

  it("a base set shows itself, ignoring the catalog", () => {
    expect(headerLogoCodesFor("SOR", [card("SHD", "SOR")])).toEqual(["SOR"]);
    expect(headerLogoCodesFor("TS26", [])).toEqual(["TS26"]);
  });

  it("a Weekly Play companion shows its base set without a catalog scan", () => {
    expect(headerLogoCodesFor("SORP", [])).toEqual(["SOR"]);
    expect(headerLogoCodesFor("LAWP", [])).toEqual(["LAW"]);
  });

  it("an Exclusives set whose printings all share one home base set shows that one logo", () => {
    const cards = [card("JTL", "C25"), card("JTL", "C25"), card("SOR", "P26")];
    expect(headerLogoCodesFor("C25", cards)).toEqual(["JTL"]);
  });

  it("an Exclusives set spanning base sets shows every home base set in canonical display order", () => {
    // Deliberately inserted out of order -- the sort must impose
    // BASE_SET_ORDER, not insertion or alphabetical order.
    const cards = [
      card("LOF", "J25"),
      card("SOR", "J25"),
      card("TWI", "J25"),
      card("SOR", "J25"),
      card("SHD", "OTHER"),
    ];
    expect(headerLogoCodesFor("J25", cards)).toEqual(["LOF", "TWI", "SOR"]); // PORT (BL-258)
  });

  it("a non-base home set is never emitted, and an unmapped selection yields []", () => {
    // A printing whose own home somehow isn't a base set has no logo asset.
    expect(headerLogoCodesFor("GG", [card("GG", "GG")])).toEqual([]);
    expect(headerLogoCodesFor("UNKNOWN", [card("SOR", "SORP")])).toEqual([]);
  });
});

// CREATE (BL-258): FR2-01 -- the one literal definition, pinned end to end.
describe("FR2-01 set order newest first (BL-258)", () => {
  const MAIN = ["HMW", "ASH", "LAW", "SEC", "LOF", "JTL", "TWI", "SHD", "SOR"];

  // PORT (BL-349): IC27 follows TS26 (secondary block, release order).
  it("fr2-01 main block is literal newest first; IBH, TS26, IC27 follow it", () => {
    expect(SET_CANONICAL).toEqual(MAIN);
    expect(SET_SECONDARY).toEqual(["IBH", "TS26", "IC27"]);
    expect(BASE_SET_ORDER).toEqual([...MAIN, "IBH", "TS26", "IC27"]);
  });

  it("fr2-01 Weekly Play nests under its base in the new order", () => {
    const sets = [
      ...BASE_SET_ORDER.map((c) => makeSet(c)),
      ...MAIN.map((c) => makeSet(weeklyPlayCodeFor(c), { is_base_set: false })),
    ];
    const { baseGroups } = allSetsGroups(sets);
    expect(baseGroups.map((g) => g.key)).toEqual([...MAIN, "IBH", "TS26", "IC27"]); // PORT (BL-349)
    expect(baseGroups[0].memberCodes).toEqual(["HMW", "HMWP"]);
    expect(baseGroups[8].memberCodes).toEqual(["SOR", "SORP"]);
    expect(baseGroups[9].memberCodes).toEqual(["IBH"]);
  });

  it("fr2-01 exclusives' subgroup order and membership are unchanged", () => {
    expect(EXCLUSIVE_SUBGROUPS.map((g) => [g.label, [...g.codes]])).toEqual([
      ["Convention Exclusives", ["C24", "C25", "C26"]],
      ["Judge Program", ["J24", "J25"]],
      ["Promos", ["P25", "P26"]],
      ["Other promos", ["G25", "G26", "MV26", "GG", "CST"]],
    ]);
  });

  it("fr2-01 headerLogoCodesFor returns home bases in the new order", () => {
    const cards = ["SOR", "HMW", "SHD", "LAW"].map((c) => ({
      set_code: c,
      source_set_code: "J25",
    }));
    expect(headerLogoCodesFor("J25", cards)).toEqual(["HMW", "LAW", "SHD", "SOR"]);
  });
});
