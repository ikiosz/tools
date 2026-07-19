import mysql from "mysql2/promise"

// Configuração da conexão com o banco de dados
const dbConfig = {
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "ragnarok",
  password: process.env.DB_PASSWORD || "ragnarok",
  database: process.env.DB_NAME || "rathena_tools",
}

// Função para executar consultas SQL
export async function query(sql: string, params?: any[]) {
  const connection = await mysql.createConnection(dbConfig)
  try {
    const [results] = await connection.execute(sql, params)
    return results
  } finally {
    await connection.end()
  }
}

// Pool de conexões para melhor performance
const pool = mysql.createPool(dbConfig)

// Função para executar consultas SQL usando o pool
export async function queryPool(sql: string, params?: any[]) {
  try {
    const [results] = await pool.execute(sql, params)
    return results
  } catch (error) {
    console.error("Database error:", error)
    throw error
  }
}

export default { query, queryPool }
