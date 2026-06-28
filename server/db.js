const { createClient } = require("@supabase/supabase-js");

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

async function getFasit() {
  const { data, error } = await supabase
    .from("fasit")
    .select("data")
    .eq("id", 1)
    .single();
  if (error && error.code === "PGRST116") return null;
  if (error) throw new Error(error.message);
  return data.data;
}

async function setFasit(fasitData) {
  const now = new Date().toISOString();
  fasitData.updatedAt = now;
  const { error } = await supabase
    .from("fasit")
    .upsert({ id: 1, data: fasitData, updated_at: now });
  if (error) throw new Error(error.message);
  return fasitData;
}

module.exports = { getFasit, setFasit };
