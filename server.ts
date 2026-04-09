import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs/promises";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Simple local JSON database
const DB_FILE = path.join(__dirname, 'db.json');

async function readDb() {
  try {
    console.log(`Reading database from ${DB_FILE}`);
    const data = await fs.readFile(DB_FILE, 'utf-8');
    const parsed = JSON.parse(data);
    console.log(`Database read successfully. Applications: ${parsed.applications?.length || 0}`);
    return parsed;
  } catch (error) {
    console.warn(`Could not read database file: ${error instanceof Error ? error.message : String(error)}`);
    return { applications: [], institutions: [], courses: [], mappings: [], users: [] };
  }
}

async function writeDb(data: any) {
  try {
    console.log(`Writing database to ${DB_FILE}`);
    await fs.writeFile(DB_FILE, JSON.stringify(data, null, 2));
    console.log("Database written successfully");
  } catch (error) {
    console.error("Error writing database:", error);
    throw error;
  }
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // Auth Mock
  app.post("/api/auth/login", async (req, res) => {
    console.log("Login request:", req.body);
    const { email } = req.body;
    const db = await readDb();
    let user = db.users.find((u: any) => u.email === email);
    if (!user) {
      user = { uid: Math.random().toString(36).substr(2, 9), email, role: 'student', displayName: email.split('@')[0] };
      db.users.push(user);
      await writeDb(db);
    }
    res.json(user);
  });

  app.post("/api/users/update", async (req, res) => {
    console.log("Update user request:", req.body);
    const { uid, role } = req.body;
    const db = await readDb();
    const userIndex = db.users.findIndex((u: any) => u.uid === uid);
    if (userIndex !== -1) {
      db.users[userIndex].role = role;
      await writeDb(db);
      res.json(db.users[userIndex]);
    } else {
      res.status(404).json({ error: 'User not found' });
    }
  });

  // Applications
  app.get("/api/applications", async (req, res) => {
    console.log("Fetching applications...");
    try {
      const db = await readDb();
      console.log(`Found ${db.applications.length} applications`);
      res.json(db.applications);
    } catch (error) {
      console.error("Error in GET /api/applications:", error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  app.get("/api/mappings", async (req, res) => {
    try {
      const db = await readDb();
      res.json({
        mappings: db.mappings,
        courses: db.courses,
        institutions: db.institutions,
        applications: db.applications
      });
    } catch (error) {
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  app.get("/api/applications/:id", async (req, res) => {
    const db = await readDb();
    const app = db.applications.find((a: any) => a.id === req.params.id);
    if (!app) return res.status(404).json({ error: 'Not found' });
    
    const institutions = db.institutions.filter((i: any) => i.applicationId === app.id);
    const courses = db.courses.filter((c: any) => institutions.some(i => i.id === c.institutionId));
    const mappings = db.mappings.filter((m: any) => m.applicationId === app.id);
    
    res.json({ ...app, institutions, courses, mappings });
  });

  app.post("/api/applications/submit", async (req, res) => {
    const { application, institutions, courses, mappings } = req.body;
    const db = await readDb();
    
    const appId = Math.random().toString(36).substr(2, 9);
    const newApp = { ...application, id: appId, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
    db.applications.push(newApp);

    const instMap: Record<string, string> = {};
    for (const inst of institutions) {
      const newInstId = Math.random().toString(36).substr(2, 9);
      instMap[inst.id] = newInstId;
      db.institutions.push({ ...inst, id: newInstId, applicationId: appId });
    }

    const courseMap: Record<string, string> = {};
    for (const course of courses) {
      const newCourseId = Math.random().toString(36).substr(2, 9);
      courseMap[course.id] = newCourseId;
      db.courses.push({ ...course, id: newCourseId, institutionId: instMap[course.institutionId] });
    }

    for (const mapping of mappings) {
      const newMappingId = Math.random().toString(36).substr(2, 9);
      const mappedSourceIds = mapping.sourceCourseIds.map((id: string) => courseMap[id]);
      db.mappings.push({ ...mapping, id: newMappingId, applicationId: appId, sourceCourseIds: mappedSourceIds, status: 'Pending' });
    }

    await writeDb(db);
    res.json(newApp);
  });

  app.patch("/api/applications/:id", async (req, res) => {
    const db = await readDb();
    const index = db.applications.findIndex((a: any) => a.id === req.params.id);
    if (index !== -1) {
      db.applications[index] = { ...db.applications[index], ...req.body, updatedAt: new Date().toISOString() };
      await writeDb(db);
      res.json(db.applications[index]);
    } else {
      res.status(404).json({ error: 'Not found' });
    }
  });

  app.patch("/api/mappings/:id", async (req, res) => {
    const db = await readDb();
    const index = db.mappings.findIndex((m: any) => m.id === req.params.id);
    if (index !== -1) {
      db.mappings[index] = { ...db.mappings[index], ...req.body };
      await writeDb(db);
      res.json(db.mappings[index]);
    } else {
      res.status(404).json({ error: 'Not found' });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
