import mysql from "mysql2/promise"

// Configuração da conexão com o banco de dados
const dbConfig = {
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || "ragnarok",
  password: process.env.DB_PASSWORD || "ragnarok",
  database: process.env.DB_NAME || "rathena_tools",
  waitForConnections: true,
  // Em ambiente serverless (Vercel) mantenha o limite baixo por instância
  // para não estourar o limite de conexões do banco.
  connectionLimit: Number(process.env.DB_CONNECTION_LIMIT) || 5,
  queueLimit: 0,
  // Ative DB_SSL=true para bancos gerenciados que exigem TLS
  // (PlanetScale, Aiven, etc.). Hostinger normalmente não precisa.
  ...(process.env.DB_SSL === "true" ? { ssl: { rejectUnauthorized: true } } : {}),
}

// Pool único de conexões, reutilizado em toda a aplicação.
const pool = mysql.createPool(dbConfig)

// Função para executar consultas SQL usando o pool.
export async function queryPool(sql: string, params?: any[]) {
  try {
    const [results] = await pool.execute(sql, params)
    return results
  } catch (error) {
    console.error("Database error:", error)
    throw error
  }
}

// Mantido por compatibilidade: agora usa o mesmo pool em vez de abrir
// uma conexão nova a cada chamada.
export const query = queryPool

export default { query, queryPool }
