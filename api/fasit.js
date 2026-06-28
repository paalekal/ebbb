const { createClient } = require("@supabase/supabase-js");

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

const MOD_PIN = process.env.MOD_PIN;

module.exports = async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.status(200).end();

  if (req.method === "GET") {
    const { data, error } = await supabase
      .from("fasit")
      .select("data")
      .eq("id", 1)
      .single();
    if (error && error.code === "PGRST116") return res.json(null);
    if (error) return res.status(500).json({ error: error.message });
    return res.json(data.data);
  }

  if (req.method === "POST") {
    const { pin, fasit } = req.body;
    if (!pin || pin !== MOD_PIN)
      return res.status(401).json({ error: "Feil PIN" });
    if (!fasit || typeof fasit !== "object")
      return res.status(400).json({ error: "Ugyldig fasit-data" });

    fasit.updatedAt = new Date().toISOString();
    const { error } = await supabase
      .from("fasit")
      .upsert({ id: 1, data: fasit, updated_at: fasit.updatedAt });
    if (error) return res.status(500).json({ error: error.message });
    return res.json(fasit);
  }

  res.status(405).json({ error: "Method not allowed" });
};
