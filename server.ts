import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import sqlite3 from "sqlite3";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

if (!process.env.GEMINI_API_KEY) {
  console.warn("⚠️ WARNING: GEMINI_API_KEY environment variable is not defined. AI analysis of civic issues will not function.");
}

const app = express();
const PORT = parseInt(process.env.PORT || "3000", 10);

// Set up large payload limits for image uploads
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Initialize SQLite database
// NOTE FOR DEPLOYMENT: SQLite databases are ephemeral in serverless environments like Google Cloud Run.
// If the container scales to zero or restarts, the database will be re-created and seeded.
// For a production deployment, use a persistent volume (like Cloud Storage FUSE) or a managed database like Cloud SQL.
const db = new sqlite3.Database("civic_ai.db", (err) => {
  if (err) {
    console.error("Error opening database:", err);
  } else {
    console.log("Connected to SQLite database.");
    initializeDatabase();
  }
});

// Promisified SQLite wrappers
const dbRun = (query: string, params: any[] = []): Promise<{ lastID?: number; changes?: number }> => {
  return new Promise((resolve, reject) => {
    db.run(query, params, function (err) {
      if (err) reject(err);
      else resolve({ lastID: this.lastID, changes: this.changes });
    });
  });
};

const dbAll = <T = any>(query: string, params: any[] = []): Promise<T[]> => {
  return new Promise((resolve, reject) => {
    db.all(query, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows as T[]);
    });
  });
};

const dbGet = <T = any>(query: string, params: any[] = []): Promise<T | undefined> => {
  return new Promise((resolve, reject) => {
    db.get(query, params, (err, row) => {
      if (err) reject(err);
      else resolve(row as T);
    });
  });
};

async function initializeDatabase() {
  try {
    // Create users table
    await dbRun(`
      CREATE TABLE IF NOT EXISTS users (
        email TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        hero_score INTEGER DEFAULT 0,
        reports_count INTEGER DEFAULT 0,
        verifications_count INTEGER DEFAULT 0
      )
    `);

    // Create issues table
    await dbRun(`
      CREATE TABLE IF NOT EXISTS issues (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        image_url TEXT NOT NULL,
        description TEXT NOT NULL,
        category TEXT NOT NULL,
        severity TEXT NOT NULL,
        summary TEXT NOT NULL,
        department TEXT NOT NULL,
        latitude REAL,
        longitude REAL,
        status TEXT DEFAULT 'Reported',
        upvotes INTEGER DEFAULT 1,
        verified INTEGER DEFAULT 0,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        reporter_email TEXT NOT NULL,
        reporter_name TEXT NOT NULL,
        FOREIGN KEY(reporter_email) REFERENCES users(email)
      )
    `);

    // Create upvote log table
    await dbRun(`
      CREATE TABLE IF NOT EXISTS upvotes_log (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        issue_id INTEGER NOT NULL,
        user_email TEXT NOT NULL,
        UNIQUE(issue_id, user_email),
        FOREIGN KEY(issue_id) REFERENCES issues(id)
      )
    `);

    // Seed database if empty
    const countRow = await dbGet<{ count: number }>("SELECT COUNT(*) as count FROM users");
    if (countRow && countRow.count === 0) {
      console.log("Seeding sample issues and users...");
      await seedDatabase();
    }
  } catch (error) {
    console.error("Error setting up database tables:", error);
  }
}

async function seedDatabase() {
  try {
    const users = [
      { email: "sarah.parks@civic.org", name: "Sarah Parks", hero_score: 120, reports_count: 6, verifications_count: 10 },
      { email: "marcus.lane@civic.org", name: "Marcus Lane", hero_score: 85, reports_count: 4, verifications_count: 8 },
      { email: "elena.rostova@civic.org", name: "Elena Rostova", hero_score: 60, reports_count: 3, verifications_count: 5 },
    ];

    for (const user of users) {
      await dbRun(
        "INSERT INTO users (email, name, hero_score, reports_count, verifications_count) VALUES (?, ?, ?, ?, ?)",
        [user.email, user.name, user.hero_score, user.reports_count, user.verifications_count]
      );
    }

    // High quality SVG placeholders
    const svgWater = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300"><rect width="100%" height="100%" fill="%23e0f2fe"/><circle cx="200" cy="130" r="40" fill="%230284c7"/><path d="M200 70 L230 130 L170 130 Z" fill="%230284c7"/><path d="M150 220 Q200 200 250 220 T350 220" stroke="%2338bdf8" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M50 240 Q150 220 250 240 T350 240" stroke="%230284c7" stroke-width="6" fill="none" stroke-linecap="round"/><text x="200" y="270" font-family="sans-serif" font-size="18" font-weight="bold" fill="%230369a1" text-anchor="middle">Water Leakage / Flooding</text></svg>`;

    const svgRoad = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300"><rect width="100%" height="100%" fill="%23fef3c7"/><path d="M50 240 L350 240" stroke="%234b5563" stroke-width="20" stroke-linecap="round"/><path d="M150 160 C130 160, 110 180, 110 200 C110 220, 130 240, 150 240 C170 240, 250 240, 270 230 C280 220, 290 200, 270 180 C250 160, 170 160, 150 160 Z" fill="%231f2937"/><circle cx="150" cy="200" r="15" fill="%23111827"/><circle cx="250" cy="200" r="15" fill="%23111827"/><text x="200" y="90" font-family="sans-serif" font-size="40" text-anchor="middle">⚠️</text><text x="200" y="130" font-family="sans-serif" font-size="18" font-weight="bold" fill="%23b45309" text-anchor="middle">Hazardous Road Pothole</text></svg>`;

    const svgWaste = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300"><rect width="100%" height="100%" fill="%23f0fdf4"/><rect x="150" y="110" width="100" height="120" rx="10" fill="%2315803d"/><rect x="140" y="90" width="120" height="15" rx="5" fill="%23166534"/><path d="M180 140 L180 200 M220 140 L220 200 M200 140 L200 200" stroke="%23ffffff" stroke-width="4" stroke-linecap="round"/><text x="200" y="60" font-family="sans-serif" font-size="40" text-anchor="middle">🗑️</text><text x="200" y="260" font-family="sans-serif" font-size="18" font-weight="bold" fill="%23166534" text-anchor="middle">Illegal Garbage Dumping</text></svg>`;

    const svgElectricity = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300"><rect width="100%" height="100%" fill="%23fff1f2"/><path d="M200 40 L230 140 L180 140 L210 240" fill="none" stroke="%23e11d48" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/><path d="M200 40 L230 140 L180 140 L210 240" fill="%23f43f5e"/><text x="200" y="270" font-family="sans-serif" font-size="18" font-weight="bold" fill="%239f1239" text-anchor="middle">Power Line / Light Issue</text></svg>`;

    const issues = [
      {
        image_url: svgWater,
        description: "Significant water flooding on the sidewalk near 4th and King St. Large puddle forming, looks like a burst main.",
        category: "Water",
        severity: "High",
        summary: "Sidewalk flooding near 4th and King St due to a water main leak.",
        department: "Water Supply & Sanitation Board",
        latitude: 37.7785,
        longitude: -122.3965,
        status: "Under Review",
        upvotes: 4,
        verified: 1,
        reporter_email: "sarah.parks@civic.org",
        reporter_name: "Sarah Parks",
        created_at: new Date(Date.now() - 4 * 3600000).toISOString()
      },
      {
        image_url: svgRoad,
        description: "Dangerous tire-damaging pothole in the middle lane on Market street. Cars are swerving to avoid it.",
        category: "Road",
        severity: "High",
        summary: "A deep, hazardous pothole on Market street causing traffic to swerve.",
        department: "Department of Transportation",
        latitude: 37.7833,
        longitude: -122.4167,
        status: "Reported",
        upvotes: 2,
        verified: 0,
        reporter_email: "marcus.lane@civic.org",
        reporter_name: "Marcus Lane",
        created_at: new Date(Date.now() - 12 * 3600000).toISOString()
      },
      {
        image_url: svgWaste,
        description: "Pile of old mattresses, electronics, and garbage bags dumped on the street corner of 16th St. Blocking sidewalk.",
        category: "Waste",
        severity: "Medium",
        summary: "Illegal street corner dumping of mattresses and trash bags blocking the sidewalk.",
        department: "Waste Management Bureau",
        latitude: 37.7694,
        longitude: -122.4417,
        status: "Resolved",
        upvotes: 5,
        verified: 1,
        reporter_email: "elena.rostova@civic.org",
        reporter_name: "Elena Rostova",
        created_at: new Date(Date.now() - 36 * 3600000).toISOString()
      },
      {
        image_url: svgElectricity,
        description: "Streetlight is flickering rapidly in the lane behind 18th Ave, making the entire alley pitch black during dark phases. Feels unsafe.",
        category: "Electricity",
        severity: "Low",
        summary: "A rapidly flickering streetlight in the alleyway behind 18th Ave causing poor visibility.",
        department: "Electricity Board",
        latitude: 37.7599,
        longitude: -122.4348,
        status: "Reported",
        upvotes: 1,
        verified: 0,
        reporter_email: "sarah.parks@civic.org",
        reporter_name: "Sarah Parks",
        created_at: new Date(Date.now() - 2 * 3600000).toISOString()
      }
    ];

    for (const issue of issues) {
      const res = await dbRun(
        `INSERT INTO issues (image_url, description, category, severity, summary, department, latitude, longitude, status, upvotes, verified, reporter_email, reporter_name, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          issue.image_url,
          issue.description,
          issue.category,
          issue.severity,
          issue.summary,
          issue.department,
          issue.latitude,
          issue.longitude,
          issue.status,
          issue.upvotes,
          issue.verified,
          issue.reporter_email,
          issue.reporter_name,
          issue.created_at
        ]
      );

      const issueId = res.lastID!;

      // Log reporter's own upvote
      await dbRun("INSERT INTO upvotes_log (issue_id, user_email) VALUES (?, ?)", [issueId, issue.reporter_email]);

      // Seed extra voters to match seeded upvote count
      if (issue.upvotes > 1) {
        const otherEmails = ["sarah.parks@civic.org", "marcus.lane@civic.org", "elena.rostova@civic.org"].filter((e) => e !== issue.reporter_email);
        for (let i = 0; i < issue.upvotes - 1 && i < otherEmails.length; i++) {
          await dbRun("INSERT OR IGNORE INTO upvotes_log (issue_id, user_email) VALUES (?, ?)", [issueId, otherEmails[i]]);
        }
      }
    }
    console.log("Database seeded successfully.");
  } catch (error) {
    console.error("Failed to seed database:", error);
  }
}

// --- API ROUTES ---

// Get all issues with filters
app.get("/api/issues", async (req, res) => {
  try {
    const { category, severity } = req.query;
    let query = "SELECT * FROM issues";
    const params: any[] = [];
    const filters: string[] = [];

    if (category) {
      filters.push("category = ?");
      params.push(category);
    }
    if (severity) {
      filters.push("severity = ?");
      params.push(severity);
    }

    if (filters.length > 0) {
      query += " WHERE " + filters.join(" AND ");
    }
    query += " ORDER BY created_at DESC";

    const rows = await dbAll(query, params);
    res.json(rows);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Submit a new issue with image + GPS details + Gemini analysis
app.post("/api/issues", async (req, res) => {
  try {
    const { image_base64, mime_type, description, latitude, longitude, reporter_email, reporter_name } = req.body;

    if (!image_base64 || !mime_type || !description || !reporter_email || !reporter_name) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({ error: "GEMINI_API_KEY is not configured in environment secrets." });
    }

    // Initialize Gemini Client with standard telemetry headers
    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });

    // Remove any base64 data URL prefix if present (handles image/*, video/*, etc.)
    const cleanBase64 = image_base64.replace(/^data:[^;]+;base64,/, "");

    const imagePart = {
      inlineData: {
        mimeType: mime_type,
        data: cleanBase64,
      },
    };

    const textPart = {
      text: `Analyze this community/civic issue image. Here is the user's description: "${description}".
      Please output a structured JSON containing the following properties:
      - category: Must be exactly one of: "Road", "Water", "Electricity", "Waste", or "Other"
      - severity: Must be exactly one of: "Low", "Medium", "High", or "Critical"
      - summary: A short, concise, human-readable summary of the issue (1-2 sentences).
      - department: Recommend which government department should handle it (e.g. "Department of Transportation", "Water Supply & Sanitation Board", "Waste Management Bureau", "Electricity Board").`
    };

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: { parts: [imagePart, textPart] },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            category: { type: Type.STRING, description: "Must be exactly 'Road', 'Water', 'Electricity', 'Waste', or 'Other'" },
            severity: { type: Type.STRING, description: "Must be exactly 'Low', 'Medium', 'High', or 'Critical'" },
            summary: { type: Type.STRING, description: "A concise, human-friendly summary (1-2 sentences)." },
            department: { type: Type.STRING, description: "The recommended department to handle this issue." },
          },
          required: ["category", "severity", "summary", "department"],
        },
      },
    });

    if (!response.text) {
      throw new Error("Failed to retrieve analysis from Gemini API.");
    }

    const analysis = JSON.parse(response.text.trim());

    // Create user if not exists, increment report count, add +10 Hero points
    await dbRun(
      `INSERT INTO users (email, name, hero_score, reports_count)
       VALUES (?, ?, 10, 1)
       ON CONFLICT(email) DO UPDATE SET
         reports_count = reports_count + 1,
         hero_score = hero_score + 10,
         name = ?`,
      [reporter_email, reporter_name, reporter_name]
    );

    // Save issue to SQLite database
    const imageUrl = `data:${mime_type};base64,${cleanBase64}`;
    const insertRes = await dbRun(
      `INSERT INTO issues (image_url, description, category, severity, summary, department, latitude, longitude, reporter_email, reporter_name)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        imageUrl,
        description,
        analysis.category || "Other",
        analysis.severity || "Medium",
        analysis.summary || "A civic issue was submitted.",
        analysis.department || "General Public Works",
        latitude || null,
        longitude || null,
        reporter_email,
        reporter_name,
      ]
    );

    const issueId = insertRes.lastID!;

    // Automatically add upvote/verification from original reporter
    await dbRun("INSERT OR IGNORE INTO upvotes_log (issue_id, user_email) VALUES (?, ?)", [issueId, reporter_email]);

    const newIssue = await dbGet("SELECT * FROM issues WHERE id = ?", [issueId]);
    res.json({ issue: newIssue, analysis });
  } catch (err: any) {
    console.error("Error submitting issue:", err);
    res.status(500).json({ error: err.message || "An error occurred during issue submission" });
  }
});

// Upvote / Verify an issue
app.post("/api/issues/:id/upvote", async (req, res) => {
  try {
    const issueId = parseInt(req.params.id);
    const { user_email, user_name } = req.body;

    if (!user_email || !user_name) {
      return res.status(400).json({ error: "Missing voter identity info" });
    }

    // Check if voter already upvoted this issue
    const existingVote = await dbGet("SELECT * FROM upvotes_log WHERE issue_id = ? AND user_email = ?", [issueId, user_email]);
    if (existingVote) {
      return res.status(400).json({ error: "You have already verified/upvoted this issue." });
    }

    const issue = await dbGet("SELECT * FROM issues WHERE id = ?", [issueId]);
    if (!issue) {
      return res.status(404).json({ error: "Issue not found" });
    }

    // Log the upvote
    await dbRun("INSERT INTO upvotes_log (issue_id, user_email) VALUES (?, ?)", [issueId, user_email]);

    // Create or update voter's user stats: +2 Hero points, +1 verification count
    await dbRun(
      `INSERT INTO users (email, name, hero_score, verifications_count)
       VALUES (?, ?, 2, 1)
       ON CONFLICT(email) DO UPDATE SET
         verifications_count = verifications_count + 1,
         hero_score = hero_score + 2,
         name = ?`,
      [user_email, user_name, user_name]
    );

    // Award original reporter: +5 Hero points for verification
    if (issue.reporter_email !== user_email) {
      await dbRun("UPDATE users SET hero_score = hero_score + 5 WHERE email = ?", [issue.reporter_email]);
    }

    // Update issue votes & check for auto-verification threshold (>= 3 upvotes)
    const newUpvotes = issue.upvotes + 1;
    const verified = newUpvotes >= 3 ? 1 : 0;

    await dbRun("UPDATE issues SET upvotes = ?, verified = ? WHERE id = ?", [newUpvotes, verified, issueId]);

    const updatedIssue = await dbGet("SELECT * FROM issues WHERE id = ?", [issueId]);
    res.json(updatedIssue);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Update issue status (simulate administration/resolution)
app.post("/api/issues/:id/status", async (req, res) => {
  try {
    const issueId = parseInt(req.params.id);
    const { status } = req.body;

    if (!["Reported", "Under Review", "Resolved"].includes(status)) {
      return res.status(400).json({ error: "Invalid status value" });
    }

    const issue = await dbGet("SELECT * FROM issues WHERE id = ?", [issueId]);
    if (!issue) {
      return res.status(404).json({ error: "Issue not found" });
    }

    // If transitioning to Resolved, award reporter with a major Hero points bonus (+50 points!)
    if (status === "Resolved" && issue.status !== "Resolved") {
      await dbRun("UPDATE users SET hero_score = hero_score + 50 WHERE email = ?", [issue.reporter_email]);
    }

    await dbRun("UPDATE issues SET status = ? WHERE id = ?", [status, issueId]);

    const updatedIssue = await dbGet("SELECT * FROM issues WHERE id = ?", [issueId]);
    res.json(updatedIssue);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Get Leaderboard list
app.get("/api/leaderboard", async (req, res) => {
  try {
    const rows = await dbAll("SELECT * FROM users ORDER BY hero_score DESC, reports_count DESC LIMIT 10");
    res.json(rows);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Get Dashboard Aggregated Analytics
app.get("/api/dashboard/stats", async (req, res) => {
  try {
    const totalRes = await dbGet<{ count: number }>("SELECT COUNT(*) as count FROM issues");
    const resolvedRes = await dbGet<{ count: number }>("SELECT COUNT(*) as count FROM issues WHERE status = 'Resolved'");
    const pendingRes = await dbGet<{ count: number }>("SELECT COUNT(*) as count FROM issues WHERE status != 'Resolved'");

    const byCategory = await dbAll("SELECT category, COUNT(*) as count FROM issues GROUP BY category");
    const bySeverity = await dbAll("SELECT severity, COUNT(*) as count FROM issues GROUP BY severity");
    const byStatus = await dbAll("SELECT status, COUNT(*) as count FROM issues GROUP BY status");

    // Group locations to cluster nearby reports (rounded to 2 decimal places, approx 1.1km)
    const hotspots = await dbAll(
      `SELECT ROUND(latitude, 2) as lat_cluster, ROUND(longitude, 2) as lng_cluster,
              AVG(latitude) as latitude, AVG(longitude) as longitude,
              COUNT(*) as count,
              category as main_category
       FROM issues
       WHERE latitude IS NOT NULL AND longitude IS NOT NULL
       GROUP BY lat_cluster, lng_cluster
       ORDER BY count DESC
       LIMIT 5`
    );

    res.json({
      totalCount: totalRes?.count || 0,
      resolvedCount: resolvedRes?.count || 0,
      pendingCount: pendingRes?.count || 0,
      byCategory,
      bySeverity,
      byStatus,
      recentHotspots: hotspots.map((h: any) => ({
        area: `${h.main_category} Cluster (Lat: ${h.latitude.toFixed(3)}, Lng: ${h.longitude.toFixed(3)})`,
        count: h.count,
        latitude: h.latitude,
        longitude: h.longitude,
      })),
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// --- VITE MIDDLEWARE SETUP ---

async function startServer() {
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
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
