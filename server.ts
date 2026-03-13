import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import Database from "better-sqlite3";
import multer from "multer";
import fs from "fs";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "assessment-system-secret-key";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("database.db");

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE,
    password TEXT,
    role TEXT,
    name TEXT
  );

  CREATE TABLE IF NOT EXISTS classrooms (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    teacher_id INTEGER,
    join_code TEXT UNIQUE,
    FOREIGN KEY(teacher_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS classroom_students (
    classroom_id INTEGER,
    student_id INTEGER,
    PRIMARY KEY(classroom_id, student_id),
    FOREIGN KEY(classroom_id) REFERENCES classrooms(id),
    FOREIGN KEY(student_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS assessments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    classroom_id INTEGER,
    title TEXT,
    description TEXT,
    proof_type TEXT,
    deadline TEXT,
    FOREIGN KEY(classroom_id) REFERENCES classrooms(id)
  );

  CREATE TABLE IF NOT EXISTS submissions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    assessment_id INTEGER,
    student_id INTEGER,
    file_path TEXT,
    status TEXT,
    submitted_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(assessment_id) REFERENCES assessments(id),
    FOREIGN KEY(student_id) REFERENCES users(id)
  );
`);

const app = express();
app.use(express.json());

// File Upload Setup
const uploadDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, file.fieldname + "-" + uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({ storage });

// API Routes
app.post("/api/auth/register", async (req, res) => {
  const { email, password, role, name } = req.body;
  if (!email || !password || !role || !name) {
    return res.status(400).json({ error: "All fields are required" });
  }
  if (!email.includes("@")) {
    return res.status(400).json({ error: "Invalid email format" });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: "Password must be at least 6 characters" });
  }
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const stmt = db.prepare("INSERT INTO users (email, password, role, name) VALUES (?, ?, ?, ?)");
    const info = stmt.run(email, hashedPassword, role, name);
    
    const token = jwt.sign({ id: info.lastInsertRowid, email, role }, JWT_SECRET, { expiresIn: '24h' });
    res.json({ token, user: { id: info.lastInsertRowid, email, role, name } });
  } catch (e) {
    res.status(400).json({ error: "Email already exists" });
  }
});

app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body;
  const user = db.prepare("SELECT * FROM users WHERE email = ?").get(email) as any;
  
  if (user && await bcrypt.compare(password, user.password)) {
    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '24h' });
    res.json({ token, user: { id: user.id, email: user.email, role: user.role, name: user.name } });
  } else {
    res.status(401).json({ error: "Invalid credentials" });
  }
});

// Middleware to authenticate JWT
const authenticateToken = (req: any, res: any, next: any) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) return res.sendStatus(401);

  jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
};

// Classroom Routes
app.post("/api/classrooms", authenticateToken, (req, res) => {
  const { name, teacher_id } = req.body;
  if (!name || !teacher_id) {
    return res.status(400).json({ error: "Classroom name is required" });
  }
  try {
    const join_code = Math.random().toString(36).substring(2, 8).toUpperCase();
    const stmt = db.prepare("INSERT INTO classrooms (name, teacher_id, join_code) VALUES (?, ?, ?)");
    const info = stmt.run(name, teacher_id, join_code);
    res.json({ id: info.lastInsertRowid, name, teacher_id, join_code });
  } catch (e) {
    res.status(500).json({ error: "Failed to create classroom" });
  }
});

app.get("/api/classrooms/teacher/:id", authenticateToken, (req, res) => {
  const classrooms = db.prepare("SELECT * FROM classrooms WHERE teacher_id = ?").all(req.params.id);
  res.json(classrooms);
});

app.post("/api/classrooms/join", authenticateToken, (req, res) => {
  const { join_code, student_id } = req.body;
  const classroom = db.prepare("SELECT * FROM classrooms WHERE join_code = ?").get(join_code) as any;
  if (classroom) {
    try {
      db.prepare("INSERT INTO classroom_students (classroom_id, student_id) VALUES (?, ?)").run(classroom.id, student_id);
      res.json(classroom);
    } catch (e) {
      res.status(400).json({ error: "Already joined this classroom" });
    }
  } else {
    res.status(404).json({ error: "Invalid join code" });
  }
});

app.get("/api/classrooms/student/:id", authenticateToken, (req, res) => {
  const classrooms = db.prepare(`
    SELECT c.* FROM classrooms c
    JOIN classroom_students cs ON c.id = cs.classroom_id
    WHERE cs.student_id = ?
  `).all(req.params.id);
  res.json(classrooms);
});

// Assessment Routes
app.post("/api/assessments", authenticateToken, (req, res) => {
  const { classroom_id, title, description, proof_type, deadline } = req.body;
  if (!classroom_id || !title || !deadline) {
    return res.status(400).json({ error: "Title and deadline are required" });
  }
  try {
    const stmt = db.prepare("INSERT INTO assessments (classroom_id, title, description, proof_type, deadline) VALUES (?, ?, ?, ?, ?)");
    const info = stmt.run(classroom_id, title, description, proof_type, deadline);
    res.json({ id: info.lastInsertRowid, classroom_id, title, description, proof_type, deadline });
  } catch (e) {
    res.status(500).json({ error: "Failed to create assessment" });
  }
});

app.get("/api/assessments/classroom/:id", authenticateToken, (req, res) => {
  const assessments = db.prepare("SELECT * FROM assessments WHERE classroom_id = ?").all(req.params.id);
  res.json(assessments);
});

app.get("/api/classrooms/:id", authenticateToken, (req, res) => {
  const classroom = db.prepare("SELECT * FROM classrooms WHERE id = ?").get(req.params.id);
  if (classroom) res.json(classroom);
  else res.status(404).json({ error: "Classroom not found" });
});

app.get("/api/assessments/:id", authenticateToken, (req, res) => {
  const assessment = db.prepare("SELECT * FROM assessments WHERE id = ?").get(req.params.id);
  if (assessment) res.json(assessment);
  else res.status(404).json({ error: "Assessment not found" });
});

// Submission Routes
app.post("/api/submissions", authenticateToken, upload.single("proof"), (req, res) => {
  const { assessment_id, student_id } = req.body;
  const file_path = req.file ? `/uploads/${req.file.filename}` : "";
  const stmt = db.prepare("INSERT INTO submissions (assessment_id, student_id, file_path, status) VALUES (?, ?, ?, ?)");
  const info = stmt.run(assessment_id, student_id, file_path, "Submitted");
  res.json({ id: info.lastInsertRowid, assessment_id, student_id, file_path, status: "Submitted" });
});

app.get("/api/submissions/assessment/:id", authenticateToken, (req, res) => {
  const submissions = db.prepare(`
    SELECT s.*, u.name as student_name FROM submissions s
    JOIN users u ON s.student_id = u.id
    WHERE s.assessment_id = ?
  `).all(req.params.id);
  res.json(submissions);
});

app.get("/api/submissions/student/:id", authenticateToken, (req, res) => {
  const submissions = db.prepare("SELECT * FROM submissions WHERE student_id = ?").all(req.params.id);
  res.json(submissions);
});

// Serve uploaded files
app.use("/uploads", express.static(uploadDir));

async function startServer() {
  const PORT = 3000;

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
