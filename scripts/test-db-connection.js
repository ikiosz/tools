const mysql = require("mysql2/promise")

async function testConnection() {
  const connection = await mysql.createConnection({
    host: "localhost",
    user: "ragnarok",
    password: "ragnarok",
    database: "rathena_tools",
  })

  try {
    console.log("Tentando conectar ao banco de dados...")
    const [rows] = await connection.execute("SELECT 1 + 1 AS result")
    console.log("Conexão bem-sucedida!")
    console.log("Resultado do teste:", rows[0].result)

    // Verificar tabelas existentes
    const [tables] = await connection.execute("SHOW TABLES")
    console.log("\nTabelas encontradas no banco de dados:")
    tables.forEach((table) => {
      const tableName = Object.values(table)[0]
      console.log(`- ${tableName}`)
    })
  } catch (error) {
    console.error("Erro ao conectar ao banco de dados:", error)
  } finally {
    await connection.end()
  }
}

testConnection()
