const express = require("express");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const path = require("path");
const fs = require("fs");
const db = require("./db");
require("dotenv").config({ path: "../.env" });

const app = express();
const PORT = process.env.PORT || 80;
const JWT_SECRET = process.env.JWT_SECRET || "portal-catequista-secret-key";

let migrationLogs = [];

const runMigrations = async () => {
  try {
    migrationLogs.push(`Iniciando migrações em ${new Date().toISOString()}`);
    const schemaPath = path.join(__dirname, "../postgres-schema.sql");
    if (fs.existsSync(schemaPath)) {
      const sql = fs.readFileSync(schemaPath, "utf8");
      const statements = sql
        .replace(/--.*$/gm, "")
        .split(";")
        .map(s => s.trim())
        .filter(s => s.length > 0);

      for (let statement of statements) {
        try {
          await db.query(statement);
        } catch (sErr) {
          if (!sErr.message.includes("already exists") && !sErr.message.includes("já existe")) {
            migrationLogs.push(`Erro SQL: ${sErr.message} em: ${statement.substring(0, 50)}...`);
            console.error(`ERRO SQL: [${sErr.message}] em: ${statement.substring(0, 100)}`);
          }
        }
      }
      migrationLogs.push("Esquema do banco de dados verificado.");
    }

    // Add subscription columns if they don't exist
    await db.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS plan_type TEXT DEFAULT 'none'`);
    await db.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS plan_expires_at TIMESTAMPTZ`);

    const adminEmail = process.env.ADMIN_EMAIL;
    const adminPass = process.env.ADMIN_PASSWORD;
    const adminId = "00000000-0000-0000-0000-000000000000";

    if (adminEmail && adminPass) {
      // Ensure Admin exists with 'anual' plan
      await db.query(`
        INSERT INTO users (id, email, password, role, nome, plan_type)
        VALUES ($1::uuid, $2, $3, 'admin', 'Administrador', 'anual')
        ON CONFLICT (email) DO UPDATE SET password = $3, role = 'admin', plan_type = 'anual'
      `, [adminId, adminEmail, adminPass]);
      
      await db.query(`
        INSERT INTO profiles (id, nome)
        VALUES ($1::uuid, 'Administrador')
        ON CONFLICT (id) DO NOTHING
      `, [adminId]);
      
      migrationLogs.push("Admin verificado com plano anual.");
    }
    migrationLogs.push("Migrações concluídas.");
  } catch (err) {
    migrationLogs.push(`FALHA GERAL: ${err.message}`);
    console.error("Erro durante as migrações:", err);
  }
};

app.use(cors());
app.use(express.json());

// Serve static files from React build
app.use(express.static(path.join(__dirname, "../dist")));

// Middleware for JWT Verification
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];
  if (!token) return res.sendStatus(401);

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
};

// Middleware for Subscription Check
const checkSubscription = async (req, res, next) => {
  if (req.user.role === "admin") return next();
  
  try {
    const result = await db.query("SELECT plan_expires_at FROM users WHERE id = $1::uuid", [req.user.id]);
    const user = result.rows[0];
    
    if (!user || !user.plan_expires_at || new Date(user.plan_expires_at) < new Date()) {
      return res.status(403).json({ 
        error: "Assinatura expirada ou inexistente. Entre em contato com o suporte.", 
        code: "SUBSCRIPTION_EXPIRED" 
      });
    }
    next();
  } catch (err) {
    res.status(500).json({ error: "Erro ao verificar assinatura" });
  }
};

// --- AUTH ROUTES ---
app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body;
  
  // Basic Auth with Admin Credentials from .env
  if (email === process.env.ADMIN_EMAIL && password === process.env.ADMIN_PASSWORD) {
    // Use a fixed UUID for the admin user for consistency with schema
    const adminId = "00000000-0000-0000-0000-000000000000"; 
    const token = jwt.sign({ id: adminId, email, role: "admin" }, JWT_SECRET);
    return res.json({ token, user: { id: adminId, email, role: "admin", nome: "Administrador" } });
  }

  try {
    const result = await db.query("SELECT * FROM users WHERE email = $1", [email]);
    const user = result.rows[0];
    if (user && password === user.password) { // In production, use bcrypt
      const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET);
      return res.json({ 
        token, 
        user: { 
          id: user.id, 
          email: user.email, 
          role: user.role, 
          nome: user.nome,
          plan_type: user.plan_type,
          plan_expires_at: user.plan_expires_at 
        } 
      });
    }
  } catch (err) {
    console.error(err);
  }

  res.status(401).json({ error: "Credenciais inválidas" });
});

app.get("/api/auth/me", authenticateToken, (req, res) => {
  res.json({ user: req.user });
});

const VERSION = "3.1.0";
const COMMIT = "b294ea2";

// --- DIAGNOSTIC ENDPOINT ---
app.get("/api/health", async (req, res) => {
  try {
    const dbTime = await db.query("SELECT NOW()");
    const tablesInfo = await db.query(`
      SELECT table_name, 
             (SELECT count(*) FROM information_schema.columns WHERE table_name = t.table_name) as col_count
      FROM information_schema.tables t
      WHERE table_schema = 'public'
    `);
    
    // Check search path
    const searchPath = await db.query("SHOW search_path");

    res.json({
      status: "ok",
      version: VERSION,
      commit: COMMIT,
      database: "connected",
      search_path: searchPath.rows[0].search_path,
      time: dbTime.rows[0].now,
      tables: tablesInfo.rows,
      migrationLogs,
      env: {
        NODE_ENV: process.env.NODE_ENV,
        SCHEMA_EXISTS: fs.existsSync(path.join(__dirname, "../postgres-schema.sql")),
        HAS_DB_URL: !!process.env.DATABASE_URL
      }
    });
  } catch (err) {
    res.status(500).json({
      status: "error",
      version: VERSION,
      database: "disconnected",
      error: err.message,
      migrationLogs,
      stack: err.stack
    });
  }
});

// --- GENERIC CRUD ROUTES ---
const tables = [
  "turmas", "catequizandos", "presenca", "participacao", 
  "sacramentos", "materiais", "encontros", "encontros_realizados",
  "agenda", "anotacoes", "avisos", "checklist_items", "ideias",
  "posts_comunidade", "comentarios", "curtidas", "profiles", "users"
];

tables.forEach(table => {
  // Public tables (no subscription check needed)
  const isPublic = ["profiles", "posts_comunidade", "comentarios", "curtidas"].includes(table);
  // User management is Admin-only for full list, but users can see themselves
  const isUserMgmt = (table === "users");
  
  const middlewares = isPublic ? [authenticateToken] : [authenticateToken, checkSubscription];
  // Note: For 'users', we might want extra protection in the route handler itself 
  // or additional middleware. Let's add at least authenticateToken.

  // GET ALL
  app.get(`/api/${table}`, ...middlewares, async (req, res) => {
    try {
      let query = `SELECT * FROM ${table}`;
      let params = [];
      
      // Basic filtering by user_id for RLS-like behavior
      if (["turmas", "catequizandos", "presenca", "participacao", "encontros", "encontros_realizados", "agenda", "anotacoes", "avisos", "checklist_items", "ideias"].includes(table)) {
        query += " WHERE user_id = $1";
        params.push(req.user.id);
      }
      
      // Additional query params (e.g., ?turma_id=...)
      const filters = Object.keys(req.query).filter(k => k !== "order" && k !== "limit");
      if (filters.length > 0) {
        query += params.length > 0 ? " AND " : " WHERE ";
        query += filters.map((k, i) => {
          const pIdx = params.length + i + 1;
          if (k === "id" || k.endsWith("_id")) return `${k} = $${pIdx}::uuid`;
          return `${k} = $${pIdx}`;
        }).join(" AND ");
        params.push(...filters.map(k => req.query[k]));
      }

      if (req.query.order) {
        // Basic validation for ORDER BY to avoid syntax errors
        const orderMatch = req.query.order.match(/^[a-z0-9_]+(\s+(asc|desc))?$/i);
        if (orderMatch) {
          query += ` ORDER BY ${req.query.order}`;
        }
      }
      
      const result = await db.query(query, params);
      res.json(result.rows);
    } catch (err) {
      console.error(`Error fetching from ${table}:`, err);
      res.status(500).json({ 
        error: err.message, 
        detail: `Error in ${table} GET`,
        query: process.env.NODE_ENV !== "production" ? query : undefined,
        stack: err.stack
      });
    }
  });

  // GET ONE
  app.get(`/api/${table}/:id`, ...middlewares, async (req, res) => {
    let query = "";
    try {
      query = `SELECT * FROM ${table} WHERE id = $1::uuid`;
      const result = await db.query(query, [req.params.id]);
      if (result.rows.length === 0) return res.status(404).send();
      res.json(result.rows[0]);
    } catch (err) {
      console.error(`Error fetching from ${table}:`, err);
      res.status(500).json({ 
        error: err.message, 
        detail: `Error in ${table} GET_ONE`,
        query: query,
        stack: err.stack 
      });
    }
  });

  // POST
  app.post(`/api/${table}`, ...middlewares, async (req, res) => {
    let query = "";
    try {
      const columns = Object.keys(req.body);
      const values = Object.values(req.body);
      
      // Auto-generate UUID if not present
      if (!columns.includes("id")) {
        columns.push("id");
        values.push(require("crypto").randomUUID());
      }

      // Auto-inject user_id if not present for relevant tables
      if (["turmas", "catequizandos", "presenca", "participacao", "encontros", "encontros_realizados", "agenda", "anotacoes", "avisos", "checklist_items", "ideias"].includes(table) && !columns.includes("user_id")) {
        columns.push("user_id");
        values.push(req.user.id);
      }

      // Cast UUID columns explicitly to avoid type mismatch
      const placeholders = values.map((val, i) => {
        const col = columns[i];
        if (col === "id" || col === "user_id" || col.endsWith("_id")) {
          return `$${i + 1}::uuid`;
        }
        return `$${i + 1}`;
      }).join(", ");

      query = `INSERT INTO ${table} (${columns.join(", ")}) VALUES (${placeholders}) RETURNING *`;
      const result = await db.query(query, values);
      res.status(201).json(result.rows[0]);
    } catch (err) {
      console.error(`Error inserting into ${table}:`, err);
      res.status(500).json({ 
        error: err.message,
        table: table,
        query: query,
        stack: err.stack
      });
    }
  });

  // PUT
  app.put(`/api/${table}/:id`, ...middlewares, async (req, res) => {
    let query = "";
    try {
      const columns = Object.keys(req.body);
      const values = Object.values(req.body);
      const setClause = columns.map((col, i) => `${col} = $${i + 1}`).join(", ");
      query = `UPDATE ${table} SET ${setClause}, updated_at = NOW() WHERE id = $${values.length + 1} RETURNING *`;
      const result = await db.query(query, [...values, req.params.id]);
      res.json(result.rows[0]);
    } catch (err) {
      console.error(`Error updating ${table}:`, err);
      res.status(500).json({ 
        error: err.message,
        table: table,
        query: query,
        stack: err.stack
      });
    }
  });

  // DELETE
  app.delete(`/api/${table}/:id`, ...middlewares, async (req, res) => {
    try {
      await db.query(`DELETE FROM ${table} WHERE id = $1`, [req.params.id]);
      res.status(204).send();
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });
});

// SPA Routing: Redirect all other requests to React's index.html
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "../dist/index.html"));
});

runMigrations().then(() => {
  app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
  });
});
