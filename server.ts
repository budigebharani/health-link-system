import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import sqlite3 from "better-sqlite3";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const db = new sqlite3("healthlink.db");

// Initialize Database (3NF Normalized Schema)
db.exec(`
  CREATE TABLE IF NOT EXISTS patients (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    age INTEGER,
    gender TEXT,
    phone TEXT,
    email TEXT,
    address TEXT
  );

  CREATE TABLE IF NOT EXISTS doctors (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    specialization TEXT,
    contact TEXT
  );

  CREATE TABLE IF NOT EXISTS appointments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    patient_id INTEGER,
    doctor_id INTEGER,
    appointment_date DATE,
    appointment_time TIME,
    status TEXT DEFAULT 'Scheduled',
    FOREIGN KEY(patient_id) REFERENCES patients(id),
    FOREIGN KEY(doctor_id) REFERENCES doctors(id)
  );

  CREATE TABLE IF NOT EXISTS vitals (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    patient_id INTEGER,
    blood_pressure TEXT,
    heart_rate INTEGER,
    temperature REAL,
    respiratory_rate INTEGER,
    recorded_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(patient_id) REFERENCES patients(id)
  );

  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE,
    password TEXT,
    role TEXT
  );
`);

// Seed initial data if empty
const doctorCount = db.prepare("SELECT COUNT(*) as count FROM doctors").get() as { count: number };
if (doctorCount.count === 0) {
  db.prepare("INSERT INTO doctors (name, specialization, contact) VALUES (?, ?, ?)").run("Dr. Sarah Smith", "Cardiology", "555-0101");
  db.prepare("INSERT INTO doctors (name, specialization, contact) VALUES (?, ?, ?)").run("Dr. James Wilson", "General Medicine", "555-0102");
}

const userCount = db.prepare("SELECT COUNT(*) as count FROM users").get() as { count: number };
if (userCount.count === 0) {
  db.prepare("INSERT INTO users (username, password, role) VALUES (?, ?, ?)").run("admin", "admin123", "admin");
}

async function startServer() {
  const app = express();
  app.use(express.json());

  // --- Auth Routes ---
  app.post("/api/login", (req, res) => {
    const { username, password } = req.body;
    const user = db.prepare("SELECT * FROM users WHERE username = ? AND password = ?").get(username, password) as any;
    if (user) {
      res.json({ success: true, user: { username: user.username, role: user.role } });
    } else {
      res.status(401).json({ success: false, message: "Invalid credentials" });
    }
  });

  // --- API Routes (Servlets Equivalent) ---

  // Patient Management
  app.post("/api/patients", (req, res) => {
    const { name, age, gender, phone, email, address } = req.body;
    const info = db.prepare("INSERT INTO patients (name, age, gender, phone, email, address) VALUES (?, ?, ?, ?, ?, ?)").run(name, age, gender, phone, email, address);
    res.json({ id: info.lastInsertRowid });
  });

  app.get("/api/patients", (req, res) => {
    const patients = db.prepare("SELECT * FROM patients").all();
    res.json(patients);
  });

  // Doctor Management
  app.post("/api/doctors", (req, res) => {
    const { name, specialization, contact } = req.body;
    const info = db.prepare("INSERT INTO doctors (name, specialization, contact) VALUES (?, ?, ?)").run(name, specialization, contact);
    res.json({ id: info.lastInsertRowid });
  });

  app.get("/api/doctors", (req, res) => {
    const doctors = db.prepare("SELECT * FROM doctors").all();
    res.json(doctors);
  });

  // Appointment System
  app.post("/api/appointments", (req, res) => {
    const { patient_id, doctor_id, date, time } = req.body;
    const info = db.prepare("INSERT INTO appointments (patient_id, doctor_id, appointment_date, appointment_time) VALUES (?, ?, ?, ?)").run(patient_id, doctor_id, date, time);
    res.json({ id: info.lastInsertRowid });
  });

  app.get("/api/appointments/today", (req, res) => {
    const today = new Date().toISOString().split('T')[0];
    const appointments = db.prepare(`
      SELECT a.*, p.name as patient_name, d.name as doctor_name 
      FROM appointments a
      JOIN patients p ON a.patient_id = p.id
      JOIN doctors d ON a.doctor_id = d.id
      WHERE a.appointment_date = ?
    `).all(today);
    res.json(appointments);
  });

  // Vitals & Alert Engine
  app.post("/api/vitals", (req, res) => {
    const { patient_id, blood_pressure, heart_rate, temperature, respiratory_rate } = req.body;
    const info = db.prepare("INSERT INTO vitals (patient_id, blood_pressure, heart_rate, temperature, respiratory_rate) VALUES (?, ?, ?, ?, ?)").run(patient_id, blood_pressure, heart_rate, temperature, respiratory_rate);
    
    // Alert Logic (AlertEngine.java equivalent)
    const alerts = [];
    if (heart_rate > 100) alerts.push("Alert: Tachycardia detected");
    if (temperature > 38) alerts.push("Fever Alert");
    
    const bpParts = blood_pressure.split('/');
    if (bpParts.length === 2) {
      const systolic = parseInt(bpParts[0]);
      const diastolic = parseInt(bpParts[1]);
      if (systolic < 90 || diastolic < 60) alerts.push("Critical Alert: Low Blood Pressure");
    }

    res.json({ id: info.lastInsertRowid, alerts });
  });

  app.get("/api/vitals/history/:patientId", (req, res) => {
    const history = db.prepare("SELECT * FROM vitals WHERE patient_id = ? ORDER BY recorded_at DESC").all(req.params.patientId);
    res.json(history);
  });

  // Reports
  app.get("/api/reports/avg-heart-rate", (req, res) => {
    const report = db.prepare(`
      SELECT AVG(heart_rate) as avg_hr 
      FROM vitals 
      WHERE recorded_at >= date('now', '-7 days')
    `).get();
    res.json(report);
  });

  // Vite middleware for development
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

  app.listen(3000, "0.0.0.0", () => {
    console.log("Server running on http://localhost:3000");
  });
}

startServer();
