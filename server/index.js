require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { getFasit, setFasit } = require("./db");

const app = express();
const PORT = process.env.PORT || 3001;
const MOD_PIN = process.env.MOD_PIN;

app.use(cors());
app.use(express.json());

app.get("/api/fasit", async (req, res) => {
  try {
    const fasit = await getFasit();
    res.json(fasit);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.post("/api/fasit", async (req, res) => {
  const { pin, fasit } = req.body;
  if (!pin || pin !== MOD_PIN) {
    return res.status(401).json({ error: "Feil PIN" });
  }
  if (!fasit || typeof fasit !== "object") {
    return res.status(400).json({ error: "Ugyldig fasit-data" });
  }
  try {
    const saved = await setFasit(fasit);
    res.json(saved);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server kjører på http://localhost:${PORT}`);
});
