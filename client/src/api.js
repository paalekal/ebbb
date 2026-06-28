export async function fetchFasit() {
  const r = await fetch("/api/fasit");
  if (!r.ok) throw new Error(`Server svarte ${r.status}`);
  return r.json();
}

export async function saveFasit(pin, fasit) {
  const r = await fetch("/api/fasit", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ pin, fasit }),
  });
  if (r.status === 401) throw new Error("Feil PIN");
  if (!r.ok) throw new Error(`Server svarte ${r.status}`);
  return r.json();
}
