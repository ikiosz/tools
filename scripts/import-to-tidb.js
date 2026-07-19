/**
 * Importa o dump SQL para o banco na nuvem (TiDB Cloud).
 *
 * Uso:
 *   1) Preencha o arquivo .env.local na raiz do projeto com os dados do TiDB.
 *   2) Rode:  node scripts/import-to-tidb.js
 *
 * A senha fica só no seu .env.local (que está no .gitignore e nunca sai daqui).
 */

const fs = require("fs")
const path = require("path")
const mysql = require("mysql2/promise")

// --- Carrega variáveis do .env.local (parser simples) ---
function loadEnv() {
  const envPath = path.join(__dirname, "..", ".env.local")
  if (!fs.existsSync(envPath)) {
    console.error("ERRO: arquivo .env.local não encontrado na raiz do projeto.")
    console.error("Crie o .env.local com DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME, DB_SSL=true")
    process.exit(1)
  }
  const content = fs.readFileSync(envPath, "utf8")
  for (const line of content.split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z_][A-Z0-9_]*)\s*=\s*(.*)\s*$/)
    if (m) {
      let val = m[2].trim()
      // remove aspas envolventes, se houver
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
  const dumpPath = path.join(__dirname, "..", "u415631594_toolshelpdb.sql")

  if (!fs.existsSync(dumpPath)) {
    console.error("ERRO: dump não encontrado:", dumpPath)
    process.exit(1)
  }

  const baseConfig = {
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT) || 4000,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    multipleStatements: true,
    ssl: process.env.DB_SSL === "true" ? { minVersion: "TLSv1.2", rejectUnauthorized: true } : undefined,
  }

  if (!baseConfig.host || !baseConfig.user || !baseConfig.password) {
    console.error("ERRO: DB_HOST, DB_USER e DB_PASSWORD precisam estar preenchidos no .env.local")
    process.exit(1)
  }

  console.log(`> Conectando em ${baseConfig.host}:${baseConfig.port} como ${baseConfig.user} ...`)
  const conn = await mysql.createConnection(baseConfig)

  console.log(`> Criando o banco '${dbName}' (se não existir) ...`)
  await conn.query(
    `CREATE DATABASE IF NOT EXISTS \`${dbName}\` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
  )
  await conn.query(`USE \`${dbName}\``)

  console.log("> Lendo o dump e importando (isso pode levar alguns segundos) ...")
  const sql = fs.readFileSync(dumpPath, "utf8")

  await conn.query("SET FOREIGN_KEY_CHECKS=0")
  await conn.query(sql)
  await conn.query("SET FOREIGN_KEY_CHECKS=1")

  // Verificação: conta tabelas e usuários
  const [tables] = await conn.query(
    "SELECT COUNT(*) AS n FROM information_schema.tables WHERE table_schema = ?",
    [dbName]
  )
  let userCount = null
  try {
    const [u] = await conn.query(`SELECT COUNT(*) AS n FROM \`${dbName}\`.users`)
    userCount = u[0].n
  } catch (_) {}

  console.log("")
  console.log("==================================================")
  console.log(`✅ Importação concluída no banco '${dbName}'`)
  console.log(`   Tabelas criadas: ${tables[0].n}`)
  if (userCount !== null) console.log(`   Usuários importados: ${userCount}`)
  console.log("==================================================")

  await conn.end()
}

main().catch((err) => {
  console.error("")
  console.error("❌ Falha na importação:")
  console.error(err.message)
  process.exit(1)
})
