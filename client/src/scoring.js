import { GROUPS, NONE } from "./data";

export const nb = (n) =>
  Number.isInteger(n)
    ? String(n)
    : String(Math.round(n * 10) / 10).replace(".", ",");

const eq = (a, b) =>
  (a || "").trim().toLowerCase() === (b || "").trim().toLowerCase();

function scoreItem(label, pick, pickVal, fasitVal, pts) {
  if (fasitVal == null) return { label, pick, state: "pending", pts: 0, max: pts };
  if (fasitVal === NONE) return { label, pick, state: "wrong", pts: 0, max: 0 };
  const answers = Array.isArray(fasitVal) ? fasitVal : [fasitVal];
  const ok = answers.some((v) => eq(pickVal, v));
  return { label, pick, state: ok ? "right" : "wrong", pts: ok ? pts : 0, max: 0 };
}

export function score(p, fasit) {
  const items = [];

  for (const g of GROUPS) {
    const picks = p.groups[g] || [];
    const teams = picks.map((t) => {
      const st = fasit.groups[g]?.[t] || null;
      return { name: t, state: st === "in" ? "right" : st === "out" ? "wrong" : "pending" };
    });
    const pts = teams.filter((t) => t.state === "right").length * 0.5;
    const max = teams.filter((t) => t.state === "pending").length * 0.5;
    items.push({
      label: `Gruppe ${g} (0,5p/lag)`,
      group: true,
      teams,
      pts,
      max,
      state: max > 0 ? "pending" : pts > 0 ? "right" : "wrong",
    });
  }

  for (const [k, base, lbl] of [
    ["winner", 5, "Vinner"],
    ["second", 3, "Andreplass"],
    ["third", 1, "Tredjeplass"],
  ]) {
    const pk = p[k];
    const tot = base + pk.bonus;
    items.push(
      scoreItem(
        `${lbl} (+${nb(pk.bonus)} bonus)`,
        `${pk.team} (+${nb(pk.bonus)})`,
        pk.team,
        fasit[k],
        tot
      )
    );
  }

  items.push(scoreItem("Folkets favoritt (2p)", p.popular, p.popular, fasit.popular, 2));

  for (const [k, pts, lbl] of [
    ["topscorer", 3, "Toppscorer"],
    ["assist", 2, "Assistkonge"],
    ["keeper", 1, "Keeper"],
    ["young", 1, "Beste unge"],
    ["mvp", 1, "MVP"],
  ]) {
    items.push(scoreItem(`${lbl} (${pts}p)`, p[k].name, p[k].name, fasit[k], pts));
  }

  for (const [k, lbl] of [
    ["mostGoals", "Flest mål"],
    ["fewestConceded", "Færrest baklengs"],
    ["mostConceded", "Flest baklengs"],
  ]) {
    items.push(scoreItem(`${lbl} (2p)`, p[k], p[k], fasit[k], 2));
  }

  items.push(scoreItem("Ryerson frisyre (1p)", p.ryerson, p.ryerson, fasit.ryerson, 1));

  for (const [key, goodState, lbl] of [
    ["noPlaytime", "noplay", "Ingen spilletid"],
    ["cards", "card", "Kort"],
  ]) {
    const players = (p[key] || []).map((name) => {
      const st = fasit[key][name] || null;
      return {
        name,
        state:
          st === null ? "pending" : st === goodState ? "right" : "wrong",
      };
    });
    const pts = players.reduce(
      (s, pl) => s + (pl.state === "right" ? 0.5 : pl.state === "wrong" ? -0.5 : 0),
      0
    );
    const max = players.filter((pl) => pl.state === "pending").length * 0.5;
    items.push({
      label: `${lbl} (±0,5p)`,
      group: true,
      teams: players,
      pts,
      max,
      state: max > 0 ? "pending" : pts > 0 ? "right" : "wrong",
    });
  }

  items.push(scoreItem("Norge sluttresultat (3p)", p.norway, p.norway, fasit.norway, 3));
  items.push(scoreItem("Østigård-tabbe (1p)", p.ostigaard, p.ostigaard, fasit.ostigaard, 1));
  items.push(
    scoreItem(
      "Thorsby-kort (1p)",
      String(p.thorsbyCards),
      String(p.thorsbyCards),
      fasit.thorsbyCards == null ? null : String(fasit.thorsbyCards),
      1
    )
  );
  items.push(
    scoreItem(
      "Haaland-mål (1p)",
      String(p.haalandGoals),
      String(p.haalandGoals),
      fasit.haalandGoals == null ? null : String(fasit.haalandGoals),
      1
    )
  );

  const settled = items.reduce((s, it) => s + it.pts, 0);
  const max = settled + items.reduce((s, it) => s + it.max, 0);
  return { items, settled, max };
}

export function mkFasit() {
  return {
    groups: Object.fromEntries(GROUPS.map((g) => [g, {}])),
    winner: null,
    second: null,
    third: null,
    popular: "Spania",
    topscorer: null,
    assist: null,
    keeper: null,
    young: null,
    mvp: null,
    mostGoals: null,
    fewestConceded: null,
    mostConceded: null,
    ryerson: null,
    ostigaard: null,
    noPlaytime: {},
    cards: {},
    norway: null,
    thorsbyCards: null,
    haalandGoals: null,
    updatedAt: null,
  };
}
