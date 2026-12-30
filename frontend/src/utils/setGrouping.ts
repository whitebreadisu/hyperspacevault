import type { CardSet } from "../api/sets";

/** The set grouping/ordering model, app-wide (App Spec §5.1, §5.13).
 * Every set is exactly one of: a base set (canonical or secondary), a
 * Weekly Play companion (nests under its base set -- only Weekly Play sets
 * nest), or an Exclusive (everything else). This module is the single
 * documented source for that structure/membership/order -- do not
 * re-derive it ad hoc elsewhere; the Add Cards set dropdown
 * (SetDropdown.tsx), the phone's set chooser and FilterPanel's Set
 * multi-select key off these same constants.
 *
 * ORDER RULE (App Spec §5.1, ADR-0031): main-release sets are listed
 * NEWEST FIRST (HMW ... SOR). The secondary base sets (Intro Battle: Hoth,
 * Twin Suns, Icons 2027) keep their place after the main block, in release
 * order (a new secondary set is appended); Weekly Play sets follow their base set;
 * every other set keeps its existing position. **A new main set is added
 * at the FRONT of SET_CANONICAL** (and of the backend blocks in
 * services/set_order.py).
 * Nothing here should be derived from `is_base_set` alone (MV26 anchors only
 * to ASH but is still an Exclusive, so anchoring != base-set membership). */

/** Canonical base sets, display order: newest main release first. */
export const SET_CANONICAL: readonly string[] = [
  "HMW",
  "ASH",
  "LAW",
  "SEC",
  "LOF",
  "JTL",
  "TWI",
  "SHD",
  "SOR",
];

/** Secondary base sets, kept after the main block in release order (IBH,
 * TS26, IC27; a new one is appended) -- UI-mechanically the same tier as
 * canonical (View 2's base-group list), but a separate block in View 1. */
export const SET_SECONDARY: readonly string[] = ["IBH", "TS26", "IC27"];

/** Every base set, canonical then secondary -- the guaranteed base-only
 * ordering (View 1). */
export const BASE_SET_ORDER: readonly string[] = [...SET_CANONICAL, ...SET_SECONDARY];

export interface ExclusiveSubgroup {
  label: string;
  codes: readonly string[];
}

/** Exclusives, subgrouped (View 2's 4th+ groups) -- years first within a
 * subgroup, undated merch last (see "Other promos"). */
export const EXCLUSIVE_SUBGROUPS: readonly ExclusiveSubgroup[] = [
  { label: "Convention Exclusives", codes: ["C24", "C25", "C26"] },
  { label: "Judge Program", codes: ["J24", "J25"] },
  { label: "Promos", codes: ["P25", "P26"] },
  { label: "Other promos", codes: ["G25", "G26", "MV26", "GG", "CST"] },
];

/** A base set's Weekly Play companion code -- the base code plus a trailing
 * "P" (SOR -> SORP, ...). Categorical rule: only Weekly Play sets nest under
 * a base set, and they always follow this naming convention. */
export function weeklyPlayCodeFor(baseCode: string): string {
  return `${baseCode}P`;
}

export function isCanonicalSet(code: string): boolean {
  return SET_CANONICAL.includes(code);
}

export function isSecondaryBaseSet(code: string): boolean {
  return SET_SECONDARY.includes(code);
}

/** True for a main-release set (a SET_CANONICAL member) or the Weekly
 * Play companion of one -- the block the Set column's descending sort reverses
 * (oldest first). IBH, TS26, IC27 and every other set are outside it. */
export function isMainBlockSet(code: string): boolean {
  return SET_CANONICAL.some((base) => base === code || weeklyPlayCodeFor(base) === code);
}

/** True for any base set (canonical or secondary) -- the same codes the
 * backend's curated BASE_SET_CODES (ingestion/swuapi_transform.py)
 * enumerates. */
export function isBaseSetCode(code: string): boolean {
  return isCanonicalSet(code) || isSecondaryBaseSet(code);
}

/** Sort rank for the guaranteed ordering: canonical (newest first), then
 * secondary, then everything else (a stable high rank --
 * callers needing a deterministic order for the "rest" should add their own
 * tiebreak, e.g. `.sort((a, b) => setSortRank(a) - setSortRank(b) ||
 * a.localeCompare(b))`). */
export function setSortRank(code: string): number {
  const canonicalIndex = SET_CANONICAL.indexOf(code);
  if (canonicalIndex !== -1) return canonicalIndex;
  const secondaryIndex = SET_SECONDARY.indexOf(code);
  if (secondaryIndex !== -1) return SET_CANONICAL.length + secondaryIndex;
  return SET_CANONICAL.length + SET_SECONDARY.length + 1000;
}

/** Looks up a fetched CardSet by code, or null when the catalog hasn't
 * loaded it (e.g. not yet fetched, or a set genuinely absent from `/api/sets`
 * -- both render as "not present" rather than a crash). */
export function findSet(sets: readonly CardSet[], code: string): CardSet | null {
  return sets.find((s) => s.code === code) ?? null;
}

/** The base-set logo(s) a locked Add Cards header shows for a selected set.
 * Logo assets only exist per *base* set (public/images/set_<CODE>.png), so a
 * non-base selection displays the base set(s) its printings belong to:
 *
 *   - a base set shows itself (unchanged);
 *   - a Weekly Play companion shows its base set (categorical: WP codes are
 *     always base + trailing "P", the same convention
 *     `weeklyPlayCodeFor` encodes -- no catalog scan needed);
 *   - any other non-base set (Exclusives: C24/J25/P26/GG/...) shows the
 *     distinct home base sets (`set_code`) of the printings it released
 *     (`source_set_code === selected`), in canonical display order -- one
 *     logo when they all map to a single base set, several side by side
 *     when the container spans base sets.
 *
 * `cards` is the Add Cards catalog (AddCardsCatalogEntry is structurally
 * compatible); only the two set-code fields are read. A home set that is
 * somehow not a base set is skipped (no asset to show), so an unknown or
 * unmapped selection yields [] and the caller renders no logo rather than a
 * broken image. */
export function headerLogoCodesFor(
  selectedCode: string,
  cards: readonly { set_code: string; source_set_code: string }[]
): string[] {
  if (isBaseSetCode(selectedCode)) return [selectedCode];
  const wpBase = BASE_SET_ORDER.find((base) => weeklyPlayCodeFor(base) === selectedCode);
  if (wpBase) return [wpBase];
  const homes = new Set<string>();
  for (const c of cards) {
    if (c.source_set_code === selectedCode && isBaseSetCode(c.set_code)) homes.add(c.set_code);
  }
  return [...homes].sort((a, b) => setSortRank(a) - setSortRank(b));
}

/** One rail group for the logo-rail dropdown layout: a rail cell (a base
 * set's logo, or an Exclusives subgroup's text label) beside one or more
 * member rows, in order. `logoCode` is set for a real-set rail cell;
 * `label` is set for an Exclusives subgroup rail cell -- exactly one of the
 * two is ever present. */
export interface SetRailGroup {
  key: string;
  logoCode: string | null;
  label: string | null;
  memberCodes: string[];
}

/** View 1 (base sets only, the default dropdown): one rail group per
 * present base set, canonical block then secondary block, in the
 * guaranteed order above. Absent sets (not yet loaded / not present in `/api/sets`)
 * are simply omitted -- never rendered as an empty/broken group. */
export function baseOnlyGroups(sets: readonly CardSet[]): {
  canonical: SetRailGroup[];
  secondary: SetRailGroup[];
} {
  const toGroup = (code: string): SetRailGroup | null =>
    findSet(sets, code) ? { key: code, logoCode: code, label: null, memberCodes: [code] } : null;
  return {
    canonical: SET_CANONICAL.map(toGroup).filter((g): g is SetRailGroup => g !== null),
    secondary: SET_SECONDARY.map(toGroup).filter((g): g is SetRailGroup => g !== null),
  };
}

/** View 2 ("Show all sets"): a rail group per present base set (canonical
 * then secondary, UI-mechanically the same tier), each holding [base row,
 * Weekly Play row] when the companion is present -- base set always first,
 * its Weekly Play companion second -- followed by the Exclusives subgroups
 * (only the subgroups that have at least one present member). */
export function allSetsGroups(sets: readonly CardSet[]): {
  baseGroups: SetRailGroup[];
  exclusiveGroups: SetRailGroup[];
} {
  const baseGroups = BASE_SET_ORDER.filter((code) => findSet(sets, code)).map((code) => {
    const wpCode = weeklyPlayCodeFor(code);
    const memberCodes = findSet(sets, wpCode) ? [code, wpCode] : [code];
    return { key: code, logoCode: code, label: null, memberCodes };
  });

  const exclusiveGroups = EXCLUSIVE_SUBGROUPS.map(({ label, codes }): SetRailGroup | null => {
    const memberCodes = codes.filter((code) => findSet(sets, code));
    if (memberCodes.length === 0) return null;
    return { key: label, logoCode: null, label, memberCodes };
  }).filter((g): g is SetRailGroup => g !== null);

  return { baseGroups, exclusiveGroups };
}
