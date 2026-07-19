/**
 * Roda o database/migrations.sql (índices de otimização) no banco na nuvem.
 * Usa os mesmos dados do .env.local. A senha nunca é impressa.
 *
 * Uso:  node scripts/run-migrations.js
 */

const fs = require("fs")
const path = require("path")
const mysql = require("mysql2/promise")

function loadEnv() {
  const envPath = path.join(__dirname, "..", ".env.local")
  const content = fs.readFileSync(envPath, "utf8")
  for (const line of content.split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z_][A-Z0-9_]*)\s*=\s*(.*)\s*$/)
    if (m) {
      let val = m[2].trim()
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1)
      }
      if (!(m[1] in process.env)) process.env[m[1]] = val
    }
  }
}

async function main() {
  loadEnv()
  const dbName = process.env.DB_NAME || "rathena_tools"

  const conn = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT) || 4000,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: dbName,
    multipleStatements: true,
    ssl: process.env.DB_SSL === "true" ? { minVersion: "TLSv1.2", rejectUnauthorized: true } : undefined,
  })

  // Índices de otimização (idempotentes com IF NOT EXISTS no MySQL 8 / TiDB).
  const statements = [
    "CREATE INDEX IF NOT EXISTS idx_visits_ip_date ON visits (ip_address, visit_date)",
    "CREATE INDEX IF NOT EXISTS idx_download_history_date ON download_history (download_date)",
    "CREATE INDEX IF NOT EXISTS idx_user_login_history_login_date ON user_login_history (login_date)",
  ]

  for (const stmt of statements) {
    try {
      await conn.query(stmt)
      console.log("OK:", stmt.split(" ON ")[0])
    } catch (e) {
      console.log("IGNORADO (provavelmente já existe):", stmt.split(" ON ")[0], "-", e.message)
    }
  }

  console.log("\n✅ Índices aplicados.")
  await conn.end()
}

main().catch((err) => {
  console.error("❌ Falha:", err.message)
  process.exit(1)
})
