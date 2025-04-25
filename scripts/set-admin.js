// Este script define um usuário como administrador
// Uso: node scripts/set-admin.js email@exemplo.com

const mysql = require("mysql2/promise")
require("dotenv").config()

async function setAdmin() {
  const email = process.argv[2]

  if (!email) {
    console.error("Por favor, forneça um email: node scripts/set-admin.js email@exemplo.com")
    process.exit(1)
  }

  try {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
    })

    // Verificar se o usuário existe
    const [users] = await connection.execute("SELECT * FROM users WHERE email = ?", [email])

    if (users.length === 0) {
      console.error(`Usuário com email ${email} não encontrado.`)
      process.exit(1)
    }

    // Definir o usuário como administrador
    await connection.execute("UPDATE users SET is_admin = true WHERE email = ?", [email])

    console.log(`Usuário ${email} definido como administrador com sucesso!`)

    await connection.end()
  } catch (error) {
    console.error("Erro ao definir usuário como administrador:", error)
    process.exit(1)
  }
}

setAdmin()
