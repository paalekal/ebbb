import { useState, useEffect, useMemo, useRef } from "react";
import { DATA, GROUPS, NONE } from "./data";
import { score, mkFasit, nb } from "./scoring";
import { fetchFasit, saveFasit } from "./api";

const ST = {
  right: { bg: "rgba(62,124,79,.14)", bd: "#3E7C4F", fg: "#2F6440" },
  wrong: { bg: "rgba(169,58,46,.12)", bd: "#A93A2E", fg: "#8F2F25" },
  pending: { bg: "rgba(43,33,24,.05)", bd: "rgba(43,33,24,.3)", fg: "var(--mute)" },
};

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Alfa+Slab+One&display=swap');
:root{--bord:#DCCEAF;--papir:#F2E8D0;--blekk:#2B2118;--kaffe:#6F4A2F;--rod:#AC4936;--mute:#8C7E6A;}
*{box-sizing:border-box;}
html,body,#root{margin:0;padding:0;background:#DCCEAF;}
.app{min-height:100vh;color:var(--blekk);background:var(--bord);font-family:system-ui,sans-serif;padding:0 0 60px;}
.wrap{max-width:680px;margin:0 auto;padding:0 14px;position:relative;z-index:1;}
.hero{background:var(--papir);border:2px solid var(--blekk);border-radius:3px;box-shadow:4px 4px 0 rgba(43,33,24,.18);padding:18px 18px 14px;margin:18px 0 4px;position:relative;}
.tape{position:absolute;width:72px;height:21px;top:-10px;background:rgba(210,191,142,.8);box-shadow:0 1px 2px rgba(43,33,24,.18);}
.tape.t1{left:16px;transform:rotate(-5deg);}
.tape.t2{right:24px;transform:rotate(3.5deg);}
.burn{position:absolute;bottom:9px;right:16px;width:16px;height:16px;border-radius:50%;background:radial-gradient(circle,rgba(28,18,9,.62) 0 2.5px,rgba(72,46,20,.5) 3.5px 5px,rgba(150,100,50,.28) 6.5px,transparent 8px);}
.eyebrow{margin:0 0 6px;font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:var(--kaffe);border-bottom:1px dashed rgba(43,33,24,.3);padding-bottom:6px;}
.title{font-family:'Alfa Slab One',Georgia,serif;font-weight:400;font-size:clamp(34px,8.5vw,56px);line-height:1;margin:0;color:var(--blekk);}
.title2{font-family:'Alfa Slab One',Georgia,serif;color:var(--rod);font-size:clamp(17px,4.2vw,26px);line-height:1.15;margin:2px 0 0;}
.sub{color:var(--mute);font-size:13.5px;margin:8px 0 0;}
.tabs{display:flex;gap:4px;margin:14px 0;position:sticky;top:0;z-index:5;background:var(--bord);padding:8px 0;}
.tab{flex:1;padding:9px 0;text-align:center;font-weight:700;text-transform:uppercase;letter-spacing:.08em;font-size:12px;cursor:pointer;border:1.5px solid var(--blekk);color:var(--blekk);background:var(--papir);border-radius:3px;box-shadow:2px 2px 0 rgba(43,33,24,.15);}
.tab.on{color:var(--papir);background:var(--blekk);box-shadow:none;}
.row{display:flex;gap:12px;align-items:center;padding:10px;cursor:pointer;border-bottom:1px dashed rgba(43,33,24,.3);}
.row:hover{background:rgba(43,33,24,.05);}
.rank{font-family:'Alfa Slab One',Georgia,serif;font-size:21px;width:34px;text-align:center;color:var(--mute);}
.pname{font-weight:600;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.pts{font-variant-numeric:tabular-nums;font-family:ui-monospace,monospace;font-size:18px;font-weight:700;}
.foot{color:var(--mute);font-size:12px;padding:10px;}
.bigpts{font-family:'Alfa Slab One',Georgia,serif;font-size:40px;color:var(--rod);margin:12px 0 6px;}
.qcard{background:var(--papir);border:1px solid rgba(43,33,24,.2);border-left:3px solid;border-radius:3px;padding:9px 12px;margin:8px 0;box-shadow:1px 2px 0 rgba(43,33,24,.08);}
.qcard:nth-of-type(odd){transform:rotate(.2deg);}
.qcard:nth-of-type(even){transform:rotate(-.18deg);}
.qlabel{font-size:13px;color:var(--mute);display:flex;justify-content:space-between;gap:8px;margin-bottom:3px;}
.qpick{font-size:15px;font-weight:600;}
.sel,.inp{width:100%;padding:9px 10px;background:var(--papir);color:var(--blekk);border:1.5px solid rgba(43,33,24,.4);border-radius:3px;font-size:14px;}
.inp{width:auto;}
.btn{padding:9px 14px;background:var(--rod);color:#FBF5E6;border:none;border-radius:3px;font-weight:700;cursor:pointer;font-size:14px;box-shadow:2px 2px 0 rgba(43,33,24,.2);}
.btn:disabled{opacity:.5;cursor:default;}
.btn.ghost{background:var(--papir);color:var(--blekk);border:1.5px solid rgba(43,33,24,.45);font-weight:500;box-shadow:none;}
.btn.ghost.on{background:var(--blekk);color:var(--papir);}
.modbox{border:2px solid var(--blekk);border-radius:3px;padding:14px;margin:10px 0 18px;background:var(--papir);box-shadow:3px 3px 0 rgba(43,33,24,.15);}
.h{font-family:'Alfa Slab One',Georgia,serif;font-weight:400;letter-spacing:.02em;font-size:17px;margin:26px 0 6px;border-bottom:2px solid var(--blekk);padding-bottom:4px;}
.hsub{font-family:system-ui,sans-serif;letter-spacing:0;font-size:12px;color:var(--mute);}
.frow{display:grid;grid-template-columns:1fr;gap:4px;margin:10px 0;}
.frow label{font-size:13px;color:var(--mute);}
.houserule{margin-top:34px;padding-top:10px;border-top:1px dashed rgba(43,33,24,.35);color:var(--mute);font-size:11.5px;letter-spacing:.04em;text-transform:uppercase;transform:rotate(-.3deg);}
@media(min-width:540px){.frow{grid-template-columns:220px 1fr;align-items:center;}.hero{transform:rotate(-.4deg);}}
@media(max-width:539px){
  .hero{transform:none;margin:10px 0 4px;}
  .wrap{padding:0 10px;}
  .tab{font-size:11px;padding:10px 0;}
  .row{padding:12px 8px;}
  .pname{font-size:14px;}
  .pts{font-size:17px;}
  .rank{font-size:18px;width:28px;}
  .qcard{padding:10px 10px;}
  .btn{padding:11px 14px;font-size:15px;}
  .bigpts{font-size:34px;}
  .sel,.inp{font-size:16px;}
}
select:disabled,input:disabled{opacity:.6;}
`;

function Chip({ name, state, onClick }) {
  const c = ST[state];
  return (
    <span onClick={onClick} style={{
      display: "inline-block", padding: "3px 9px", margin: "2px 3px", borderRadius: 4,
      background: c.bg, border: `1px solid ${c.bd}`,
      color: state === "pending" ? "var(--blekk)" : c.fg,
      fontSize: 13, cursor: onClick ? "pointer" : "default", userSelect: "none",
    }}>
      {state === "right" ? "✓ " : state === "wrong" ? "✗ " : ""}{name}
    </span>
  );
}

function Bar({ settled, top }) {
  const pct = top > 0 ? (settled / top) * 100 : 0;
  return (
    <div style={{ height: 5, background: "rgba(43,33,24,.1)", borderRadius: 3, overflow: "hidden" }}>
      <div style={{ height: "100%", width: `${pct}%`, background: "var(--rod)" }} />
    </div>
  );
}

function Leaderboard({ scores, onPick }) {
  const top = Math.max(...scores.map((s) => s.settled), 1);
  let lastPts = null, lastRank = 0;
  return (
    <div>
      {scores.map((s, i) => {
        const rank = s.settled === lastPts ? lastRank : i + 1;
        lastPts = s.settled; lastRank = rank;
        return (
          <div key={s.name} className="row" onClick={() => onPick(s.name)}>
            <div className="rank" style={rank === 1 ? { color: "var(--rod)" } : {}}>{rank}</div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 8 }}>
                <span className="pname">{s.name}</span>
                <span className="pts">{nb(s.settled)}</span>
              </div>
              <Bar settled={s.settled} top={top} />
            </div>
          </div>
        );
      })}
      <p className="foot">Trykk på en rad for å se kupongen.</p>
    </div>
  );
}

function Coupon({ scores, selected, setSelected }) {
  const s = scores.find((x) => x.name === selected) || scores[0];
  return (
    <div>
      <select className="sel" value={s.name} onChange={(e) => setSelected(e.target.value)}>
        {scores.map((x, i) => (
          <option key={x.name} value={x.name}>{i + 1}. {x.name} — {nb(x.settled)}p</option>
        ))}
      </select>
      <div className="bigpts">{nb(s.settled)} <span style={{ fontSize: 16, color: "var(--mute)" }}>poeng</span></div>
      {s.items.map((it, i) => (
        <div key={i} className="qcard" style={{ borderLeftColor: ST[it.state].bd }}>
          <div className="qlabel">
            {it.label}
            <span style={{ color: ST[it.state].fg, fontFamily: "ui-monospace,monospace" }}>
              {it.state === "pending" && !it.group ? "venter" : `${it.pts > 0 ? "+" : ""}${nb(it.pts)}p`}
            </span>
          </div>
          {it.group
            ? <div>{it.teams.map((t) => <Chip key={t.name} name={t.name} state={t.state} />)}</div>
            : <div className="qpick">{it.pick}</div>}
        </div>
      ))}
    </div>
  );
}

function FasitSelect({ value, options, onChange, locked, noneLabel }) {
  return (
    <select className="sel" disabled={locked} value={value ?? ""} onChange={(e) => onChange(e.target.value === "" ? null : e.target.value)}>
      <option value="">— ikke avgjort —</option>
      {options.map((o) => <option key={o} value={o}>{o}</option>)}
      <option value={NONE}>{noneLabel || "Avgjort: ingen tippet riktig"}</option>
    </select>
  );
}

function MultiChipSelect({ values, options, onChange, locked }) {
  const selected = Array.isArray(values) ? values : values ? [values] : [];
  const toggle = (opt) => {
    if (locked) return;
    const next = selected.includes(opt)
      ? selected.filter((v) => v !== opt)
      : [...selected, opt];
    onChange(next.length === 0 ? null : next);
  };
  return (
    <div>
      {options.map((opt) => {
        const on = selected.includes(opt);
        return (
          <span key={opt} onClick={() => toggle(opt)} style={{
            display: "inline-block", padding: "4px 10px", margin: "2px 3px",
            borderRadius: 4, fontSize: 13, cursor: locked ? "default" : "pointer",
            userSelect: "none",
            background: on ? "rgba(62,124,79,.14)" : "rgba(43,33,24,.05)",
            border: `1px solid ${on ? "#3E7C4F" : "rgba(43,33,24,.3)"}`,
            color: on ? "#2F6440" : "var(--blekk)",
          }}>
            {on ? "✓ " : ""}{opt}
          </span>
        );
      })}
      {selected.length > 0 && !locked && (
        <span onClick={() => onChange(null)} style={{
          display: "inline-block", padding: "4px 10px", margin: "2px 3px",
          borderRadius: 4, fontSize: 12, cursor: "pointer", userSelect: "none",
          background: "rgba(169,58,46,.1)", border: "1px solid #A93A2E", color: "#8F2F25",
        }}>✕ nullstill</span>
      )}
      {selected.length === 0 && <span style={{ fontSize: 12, color: "var(--mute)", marginLeft: 4 }}>— ikke avgjort —</span>}
    </div>
  );
}

function FasitPanel({ fasit, onSave, isMod, setIsMod }) {
  const [pin, setPin] = useState("");
  const [pinErr, setPinErr] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState("");
  const savedPin = useRef("");
  const locked = !isMod;

  const noPlayPlayers = useMemo(() => [...new Set(DATA.participants.flatMap((p) => p.noPlaytime))].sort(), []);
  const cardPlayers = useMemo(() => [...new Set(DATA.participants.flatMap((p) => p.cards))].sort(), []);

  const awardOptions = useMemo(() => {
    const keys = ["topscorer", "assist", "keeper", "young", "mvp"];
    return Object.fromEntries(keys.map((k) => [k, [...new Set(DATA.participants.map((p) => p[k].name))].sort()]));
  }, []);

  const teamQOptions = useMemo(() => {
    const keys = ["mostGoals", "fewestConceded", "mostConceded", "popular"];
    return Object.fromEntries(keys.map((k) => [k, [...new Set(DATA.participants.map((p) => p[k]))].sort()]));
  }, []);

  const norwayOptions = useMemo(() => [...new Set(DATA.participants.map((p) => p.norway))].sort(), []);

  const tryUnlock = async () => {
    setSaving(true);
    setPinErr("");
    try {
      await saveFasit(pin, fasit);
      savedPin.current = pin;
      setIsMod(true);
      setPin("");
    } catch (e) {
      setPinErr(e.message === "Feil PIN" ? "Feil PIN – prøv igjen." : `Feil: ${e.message}`);
      setPin("");
    } finally {
      setSaving(false);
    }
  };

  const update = async (mutator) => {
    const next = JSON.parse(JSON.stringify(fasit));
    mutator(next);
    setSaving(true);
    setSaveMsg("");
    try {
      await onSave(savedPin.current, next);
      setSaveMsg("Lagret ✓");
      setTimeout(() => setSaveMsg(""), 2000);
    } catch (e) {
      alert("Lagring feilet: " + e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      {isMod && (
        <div className="modbox" style={{ borderColor: "var(--rod)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <b style={{ color: "var(--rod)" }}>Moderator-modus aktiv {saving ? "— lagrer…" : saveMsg}</b>
            <button className="btn ghost" onClick={() => setIsMod(false)}>Lås</button>
          </div>
        </div>
      )}

      <h3 className="h">Gruppespillet <span className="hsub">klikk: grå → videre → ute</span></h3>
      {GROUPS.map((g) => (
        <div key={g} className="qcard" style={{ borderLeftColor: "rgba(43,33,24,.3)" }}>
          <div className="qlabel">Gruppe {g}</div>
          <div>
            {DATA.teamsPerGroup[g].map((t) => {
              const st = fasit.groups[g][t] || null;
              const visual = st === null ? "pending" : st === "in" ? "right" : "wrong";
              return (
                <Chip key={t} name={t} state={visual} onClick={locked ? undefined : () => {
                  const next = st === null ? "in" : st === "in" ? "out" : null;
                  update((f) => { if (next) f.groups[g][t] = next; else delete f.groups[g][t]; });
                }} />
              );
            })}
          </div>
        </div>
      ))}

      <h3 className="h">Pallen og lagspørsmål</h3>
      {[
        ["winner", "Vinner", DATA.podiumTeams],
        ["second", "Andreplass", DATA.podiumTeams],
        ["third", "Tredjeplass", DATA.podiumTeams],
        ["popular", "Folkets favoritt", teamQOptions.popular],
        ["mostGoals", "Flest mål", teamQOptions.mostGoals],
        ["fewestConceded", "Færrest baklengs", teamQOptions.fewestConceded],
        ["mostConceded", "Flest baklengs", teamQOptions.mostConceded],
      ].map(([key, lbl, opts]) => (
        <div key={key} className="frow">
          <label>{lbl}</label>
          {["mostGoals", "fewestConceded", "mostConceded"].includes(key)
            ? <MultiChipSelect values={fasit[key]} options={opts} locked={locked} onChange={(v) => update((f) => { f[key] = v; })} />
            : <FasitSelect value={fasit[key]} options={opts} locked={locked} onChange={(v) => update((f) => { f[key] = v; })} />}
        </div>
      ))}

      <h3 className="h">Priser <span className="hsub">velg én eller flere ved delt førsteplass</span></h3>
      {[
        ["topscorer", "Toppscorer"],
        ["assist", "Assistkonge"],
        ["keeper", "Beste keeper"],
        ["young", "Beste unge"],
        ["mvp", "MVP"],
      ].map(([key, lbl]) => (
        <div key={key} className="frow">
          <label>{lbl}</label>
          <MultiChipSelect values={fasit[key]} options={awardOptions[key]} locked={locked} onChange={(v) => update((f) => { f[key] = v; })} />
        </div>
      ))}

      <h3 className="h">Norge</h3>
      <div className="frow">
        <label>Sluttresultat</label>
        <FasitSelect value={fasit.norway} options={norwayOptions} locked={locked} onChange={(v) => update((f) => { f.norway = v; })} />
      </div>
      {[["ryerson", "Ryerson ny frisyre"], ["ostigaard", "Østigård-tabbe baklengs"]].map(([key, lbl]) => (
        <div key={key} className="frow">
          <label>{lbl}</label>
          <div>
            {["Ja", "Nei"].map((v) => (
              <button key={v} className={"btn ghost" + (fasit[key] === v ? " on" : "")} disabled={locked}
                onClick={() => update((f) => { f[key] = f[key] === v ? null : v; })}
                style={{ marginRight: 6 }}>{v}</button>
            ))}
          </div>
        </div>
      ))}
      <div className="frow">
        <label>Thorsby-kort</label>
        <input className="inp" type="number" disabled={locked} value={fasit.thorsbyCards ?? ""} placeholder="ikke avgjort"
          onChange={(e) => update((f) => { f.thorsbyCards = e.target.value === "" ? null : Number(e.target.value); })} />
      </div>
      <div className="frow">
        <label>Haaland-mål</label>
        <input className="inp" type="number" disabled={locked} value={fasit.haalandGoals ?? ""} placeholder="ikke avgjort"
          onChange={(e) => update((f) => { f.haalandGoals = e.target.value === "" ? null : Number(e.target.value); })} />
      </div>

      <h3 className="h">Spilletid <span className="hsub">klikk: grå → ingen spilletid (✓) → har spilt (✗)</span></h3>
      <div className="qcard" style={{ borderLeftColor: "rgba(43,33,24,.3)" }}>
        {noPlayPlayers.map((name) => {
          const st = fasit.noPlaytime[name] || null;
          const visual = st === null ? "pending" : st === "noplay" ? "right" : "wrong";
          return (
            <Chip key={name} name={name} state={visual} onClick={locked ? undefined : () => {
              const next = st === null ? "noplay" : st === "noplay" ? "played" : null;
              update((f) => { if (next) f.noPlaytime[name] = next; else delete f.noPlaytime[name]; });
            }} />
          );
        })}
        <p className="foot">✓ = ingen spilletid · ✗ = har spilt</p>
      </div>

      <h3 className="h">Kort <span className="hsub">klikk: grå → fått kort (✓) → ingen kort (✗)</span></h3>
      <div className="qcard" style={{ borderLeftColor: "rgba(43,33,24,.3)" }}>
        {cardPlayers.map((name) => {
          const st = fasit.cards[name] || null;
          const visual = st === null ? "pending" : st === "card" ? "right" : "wrong";
          return (
            <Chip key={name} name={name} state={visual} onClick={locked ? undefined : () => {
              const next = st === null ? "card" : st === "card" ? "nocard" : null;
              update((f) => { if (next) f.cards[name] = next; else delete f.cards[name]; });
            }} />
          );
        })}
        <p className="foot">✓ = fått kort · ✗ = ingen kort</p>
      </div>

      {fasit.updatedAt && (
        <p className="foot">Sist oppdatert {new Date(fasit.updatedAt).toLocaleString("no-NO")}</p>
      )}

      {!isMod && (
        <div className="modbox" style={{ marginTop: 40 }}>
          <b>Moderator-innlogging</b>
          <label style={{ display: "block", fontSize: 12, color: "var(--mute)", margin: "8px 0 4px" }}>PIN</label>
          <div style={{ display: "flex", gap: 8 }}>
            <input className="inp" type="password" inputMode="numeric" autoComplete="off" placeholder="0000"
              value={pin} style={{ flex: 1, fontSize: 16, letterSpacing: "0.2em" }}
              onChange={(e) => setPin(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") tryUnlock(); }} />
            <button className="btn" onClick={tryUnlock} disabled={saving}>Lås opp</button>
          </div>
          {pinErr && <p style={{ color: "#A93A2E", fontSize: 13 }}>{pinErr}</p>}
        </div>
      )}

      <p className="houserule">Husets regler: oppgjør i Vipps · dommerens avgjørelser er endelige · ingen klagerett · ikke ta den siste kaffen uten å sette på ny</p>
    </div>
  );
}

function Stains() {
  return (
    <div aria-hidden="true" style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0, overflow: "clip" }}>
      <svg width="220" height="220" viewBox="0 0 220 220" style={{ position: "absolute", top: 24, right: -50, opacity: 0.65, mixBlendMode: "multiply" }}>
        <defs><filter id="sr"><feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="4" seed="7" result="n" /><feDisplacementMap in="SourceGraphic" in2="n" scale="10" /></filter></defs>
        <g filter="url(#sr)">
          <circle cx="110" cy="110" r="80" fill="none" stroke="#C99159" strokeWidth="9" opacity="0.4" strokeDasharray="360 28 85 16" strokeLinecap="round" />
          <circle cx="110" cy="110" r="84" fill="none" stroke="#8E5A2B" strokeWidth="2.5" opacity="0.5" strokeDasharray="280 20 130 12" />
        </g>
      </svg>
      <svg width="240" height="220" viewBox="0 0 240 220" style={{ position: "absolute", bottom: -20, left: -50, opacity: 0.55, mixBlendMode: "multiply" }}>
        <defs><filter id="ss"><feTurbulence type="fractalNoise" baseFrequency="0.038" numOctaves="4" seed="13" result="n" /><feDisplacementMap in="SourceGraphic" in2="n" scale="14" /></filter></defs>
        <g filter="url(#ss)">
          <circle cx="110" cy="140" r="38" fill="#C08A52" opacity="0.48" />
          <circle cx="146" cy="114" r="22" fill="#B07A40" opacity="0.42" />
        </g>
      </svg>
    </div>
  );
}

export default function App() {
  const [tab, setTab] = useState("tabell");
  const [fasit, setFasit] = useState(mkFasit);
  const [selected, setSelected] = useState(DATA.participants[0].name);
  const [isMod, setIsMod] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [apiErr, setApiErr] = useState(null);
  const isModRef = useRef(false);
  useEffect(() => { isModRef.current = isMod; }, [isMod]);

  const loadFasit = async () => {
    try {
      const data = await fetchFasit();
      if (data) {
        setFasit({ ...mkFasit(), ...data, groups: { ...mkFasit().groups, ...(data.groups || {}) } });
      }
      setApiErr(null);
    } catch (e) {
      setApiErr(e.message);
    } finally {
      setLoaded(true);
    }
  };

  useEffect(() => {
    loadFasit();
    const id = setInterval(() => { if (!isModRef.current) loadFasit(); }, 15000);
    return () => clearInterval(id);
  }, []);

  const handleSave = async (pin, nextFasit) => {
    const saved = await saveFasit(pin, nextFasit);
    setFasit({ ...mkFasit(), ...saved, groups: { ...mkFasit().groups, ...(saved.groups || {}) } });
  };

  const scores = useMemo(
    () =>
      DATA.participants
        .map((p) => ({ name: p.name, ...score(p, fasit) }))
        .sort((a, b) => b.settled - a.settled || b.max - a.max || a.name.localeCompare(b.name, "no")),
    [fasit]
  );

  const settledQ = scores[0] ? scores[0].items.filter((i) => i.state !== "pending").length : 0;
  const totalQ = scores[0] ? scores[0].items.length : 0;

  return (
    <div className="app">
      <Stains />
      <style>{CSS}</style>
      <div className="wrap">
        <header className="hero">
          <span className="tape t1" /><span className="tape t2" /><span className="burn" />
          <p className="eyebrow">Fotball-VM 2026 · offisielt oppgjørssted</p>
          <h1 className="title">Enerhaugen</h1>
          <p className="title2">{"Ball, Betting & Bingo"}</p>
          <p className="sub">27 kuponger · 6 000 kr i potten</p>
          {apiErr && (
            <p className="sub" style={{ color: "var(--rod)", fontWeight: 700, marginTop: 6 }}>
              ⚠ Kan ikke nå serveren ({apiErr}).{" "}
              <button className="btn ghost" style={{ fontSize: 11, padding: "3px 8px" }} onClick={loadFasit}>↻ Prøv igjen</button>
            </p>
          )}
        </header>

        <nav className="tabs">
          {[["tabell", "Tabell"], ["kupong", "Kuponger"], ["fasit", "Fasit"]].map(([id, lbl]) => (
            <button key={id} className={"tab" + (tab === id ? " on" : "")} onClick={() => setTab(id)}>{lbl}</button>
          ))}
        </nav>

        {!loaded ? (
          <p className="foot">Kobler til server…</p>
        ) : (
          <>
            {tab === "tabell" && <Leaderboard scores={scores} onPick={(n) => { setSelected(n); setTab("kupong"); }} />}
            {tab === "kupong" && <Coupon scores={scores} selected={selected} setSelected={setSelected} />}
            {tab === "fasit" && <FasitPanel fasit={fasit} onSave={handleSave} isMod={isMod} setIsMod={setIsMod} />}
          </>
        )}
      </div>
    </div>
  );
}
