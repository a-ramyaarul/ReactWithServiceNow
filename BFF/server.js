import express, { json } from "express";
import { randomBytes, createHash } from "crypto";
import axios from "axios";
import cookieParser from "cookie-parser";
import { stringify } from "qs";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(cookieParser());
app.use(json());
app.use(
  cors({
    origin: ["http://localhost:5173", "http://localhost:5174"],
    credentials: true,
  })
);

const REDIRECT_URI = process.env.REDIRECT_URI;
const SN_INSTANCE = process.env.SN_INSTANCE || process.env.SN_INSTANCE; // Support both spellings
const CLIENT_ID = process.env.CLIENT_ID;
const CLIENT_SECRET = process.env.CLIENT_SECRET;

if (!REDIRECT_URI || !SN_INSTANCE || !CLIENT_ID || !CLIENT_SECRET) {
  console.error("Missing required environment variables:", {
    REDIRECT_URI: !!REDIRECT_URI,
    SN_INSTANCE: !!SN_INSTANCE,
    CLIENT_ID: !!CLIENT_ID,
    CLIENT_SECRET: !!CLIENT_SECRET,
  });
  process.exit(1);
}

const authEndpoint = `${SN_INSTANCE}/oauth_auth.do`;
const tokenEndpoint = `${SN_INSTANCE}/oauth_token.do`;

// Helper function to refresh token if 401/403
async function refreshTokenIfNeeded(sid, session, statusCode) {
  if ((statusCode === 401 || statusCode === 403) && session.refresh_token) {
    try {
      const data = {
        grant_type: "refresh_token",
        refresh_token: session.refresh_token,
        client_id: CLIENT_ID,
        client_secret: CLIENT_SECRET,
      };

      const refresh = await axios.post(tokenEndpoint, stringify(data), {
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
      });

      const updated = { ...session, ...refresh.data, obtained_at: Date.now() };
      tokenStore.set(sid, updated);
      return updated;
    } catch (e) {
      console.error("Token refresh failed:", e.response?.data || e.message);
      return null;
    }
  }
  return null;
}


const tokenStore = new Map();

function base64url(buf) {
  return buf
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

app.get("/auth/login", (req, res) => {
  const verifier = base64url(randomBytes(32));
  const challenge = base64url(createHash("sha256").update(verifier).digest());
  const state = base64url(randomBytes(16));
  const sessionId = base64url(randomBytes(24));

  tokenStore.set(sessionId, {
    code_verifier: verifier,
    state: state,
    expiresAt: Date.now() + 15 * 60 * 1000,
  });

  res.cookie("sid", sessionId, {
    httpOnly: true,
    secure: false,
    sameSite: "lax",
    path: "/",
    maxAge: Date.now() + 15 * 60 * 1000,
  });

  const params = new URLSearchParams({
    response_type: "code",
    client_id: CLIENT_ID,
    redirect_uri: REDIRECT_URI,
    code_challenge: challenge,
    code_challenge_method: "S256",
    state: state,
  });

  res.redirect(`${authEndpoint}?${params.toString()}`);
});

app.get("/auth/callback", async (req, res) => {
  const { code, state } = req.query;
  const sid = req.cookies.sid;
  const session = tokenStore.get(sid);

  if (!session) return res.status(400).send("Bad session");
  if (session.state !== state) return res.status(400).send("State Mismatch");

  const data = {
    grant_type: "authorization_code",
    code: code,
    redirect_uri: REDIRECT_URI,
    client_id: CLIENT_ID,
    code_verifier: session.code_verifier,
    client_secret: CLIENT_SECRET,
  };

  const resp = await axios.post(tokenEndpoint, stringify(data), {
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
  });

  tokenStore.set(sid, { ...session, ...resp.data, obtained_at: Date.now() });
  res.redirect("http://localhost:5173/");
});

app.get("/auth/status", (req, res) => {
  const sid = req.cookies.sid;
  const session = tokenStore.get(sid);
  if (!session || !session.access_token)
    return res.json({ authenticated: false });
  return res.json({ authenticated: true });
});

app.get("/auth/logout", (req, res) => {
  const sid = req.cookies.sid;
  if (sid) {
    tokenStore.delete(sid);
    res.clearCookie("sid", { path: "/" });
  }
  res.json({ ok: true });
});

// Debug endpoint to check session state
app.get("/api/debug", (req, res) => {
  const sid = req.cookies.sid;
  const session = tokenStore.get(sid);
  res.json({
    sid: sid ? "present" : "missing",
    sessionExists: !!session,
    hasAccessToken: !!session?.access_token,
    hasRefreshToken: !!session?.refresh_token,
    tokenExpiry: session?.obtained_at ? new Date(session.obtained_at + (session.expires_in * 1000)) : "unknown",
    sn_instance: SN_INSTANCE,
    cors_origin: ["http://localhost:5173", "http://localhost:5174"],
  });
});

app.get("/api/incidents", async (req, res) => {
  const sid = req.cookies.sid;
  const session = tokenStore.get(sid);

  if (!session.access_token) return res.status(401).send("Not authenticated");

  try {
    const r = await axios.get(
      `${SN_INSTANCE}/api/now/table/incident?sysparm_display_value=true&sysparm_fields=sys_id%2Cnumber%2Cstate%2Cpriority%2Cshort_description`,
      {
        headers: { Authorization: `Bearer ${session.access_token}` },
      }
    );
    res.json(r.data);
  } catch (e) {
    if (e.response.status == 401 && session.refresh_token) {
      const data = {
        grant_type: "refresh_token",
        refresh_token: session.refresh_token,
        client_id: CLIENT_ID,
      };

      try {
        const refresh = await axios.post(tokenEndpoint, stringify(data), {
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
        });

        tokenStore.set(sid, { ...session, ...refresh.data });

        const retry = await axios.get(
          `${SN_INSTANCE}/api/now/table/incident?sysparm_display_value=true&sysparm_fields=number%2Cstate%2Cpriority%2Cshort_description`,
          {
            headers: { Authorization: `Bearer ${session.access_token}` },
          }
        );
        res.json(r.data);
      } catch (e) {
        res.status(401).send("Session Expired");
      }
      res.status(e.response.status || 500).send("Upstream error");
    }
  }
});

app.delete("/api/incidents/:sys_id", async (req, res) => {
  const sid = req.cookies.sid;
  const session = tokenStore.get(sid);
  if(!session || !session.access_token) {
    return res.status(401).send("Not Authenticated");
  }
  const {sys_id} = req.params;
  try {
    const r = await axios.delete(`${SN_INSTANCE}/api/now/table/incident/${sys_id}`, {headers: {Authorization:`Bearer ${session.access_token}`}});

    res.json({
      message: "Incident Deleted Successfully",
      sys_id : sys_id,
      status: r.status,
    })
  } catch(e) {
    if (e.response?.status === 404)
      return res.status(404).send("Incident not found");
    if (e.response?.status === 401)
      return res.status(401).send("Unauthorized or token expired");

    console.error("Delete failed:", e.response?.data || e.message);
    res.status(500).send("Failed to delete incident");
  }
});


app.post("/api/incidents", async (req, res) => {
  const sid = req.cookies.sid;
  let session = tokenStore.get(sid);
  if (!session || !session.access_token)
    return res.status(401).json({ error: "Not authenticated" });

  const { impact, urgency, short_description } = req.body;

  // Validate input
  if (!impact || !urgency || !short_description) {
    return res.status(400).json({ error: "All fields (impact, urgency, short_description) are required" });
  }

  try {
    const r = await axios.post(
      `${SN_INSTANCE}/api/now/table/incident`,
      {
        impact,
        urgency,
        short_description,
      },
      { headers: { Authorization: `Bearer ${session.access_token}` } }
    );

    res.json({
      message: "Incident created successfully",
      result: r.data.result,
    });
  } catch (e) {
    // Try to refresh token and retry
    if ((e.response?.status === 401 || e.response?.status === 403) && session.refresh_token) {
      const refreshed = await refreshTokenIfNeeded(sid, session, e.response?.status);
      if (refreshed) {
        try {
          const r = await axios.post(
            `${SN_INSTANCE}/api/now/table/incident`,
            {
              impact,
              urgency,
              short_description,
            },
            { headers: { Authorization: `Bearer ${refreshed.access_token}` } }
          );
          return res.json({
            message: "Incident created successfully",
            result: r.data.result,
          });
        } catch (retryErr) {
          console.error("Retry failed:", retryErr.response?.data || retryErr.message);
          const errorMsg = retryErr.response?.data?.error?.message || retryErr.message || "Failed to insert incident after token refresh";
          return res.status(retryErr.response?.status || 500).json({ error: errorMsg });
        }
      }
    }

    console.error("Insert failed:", e.response?.data || e.message);
    const errorMsg = e.response?.data?.error?.message || e.message || "Failed to insert incident";
    res.status(e.response?.status || 500).json({ error: errorMsg });
  }
});

// ✏️ UPDATE (Edit) an existing Incident
app.put("/api/incidents/:sys_id", async (req, res) => {
  const sid = req.cookies.sid;
  let session = tokenStore.get(sid);
  if (!session || !session.access_token)
    return res.status(401).json({ error: "Not authenticated" });

  const { sys_id } = req.params;
  const { impact, urgency, short_description } = req.body;

  // Validate input
  if (!impact || !urgency || !short_description) {
    return res.status(400).json({ error: "All fields (impact, urgency, short_description) are required" });
  }

  try {
    const r = await axios.patch(
      `${SN_INSTANCE}/api/now/table/incident/${sys_id}`,
      {
        impact,
        urgency,
        short_description,
      },
      { headers: { Authorization: `Bearer ${session.access_token}` } }
    );

    res.json({
      message: "Incident updated successfully",
      result: r.data.result,
    });
  } catch (e) {
    // Try to refresh token and retry
    if ((e.response?.status === 401 || e.response?.status === 403) && session.refresh_token) {
      const refreshed = await refreshTokenIfNeeded(sid, session, e.response?.status);
      if (refreshed) {
        try {
          const r = await axios.patch(
            `${SN_INSTANCE}/api/now/table/incident/${sys_id}`,
            {
              impact,
              urgency,
              short_description,
            },
            { headers: { Authorization: `Bearer ${refreshed.access_token}` } }
          );
          return res.json({
            message: "Incident updated successfully",
            result: r.data.result,
          });
        } catch (retryErr) {
          console.error("Retry failed:", retryErr.response?.data || retryErr.message);
          const errorMsg = retryErr.response?.data?.error?.message || retryErr.message || "Failed to update incident after token refresh";
          return res.status(retryErr.response?.status || 500).json({ error: errorMsg });
        }
      }
    }

    console.error("Update failed:", e.response?.data || e.message);
    const errorMsg = e.response?.data?.error?.message || e.message || "Failed to update incident";
    res.status(e.response?.status || 500).json({ error: errorMsg });
  }
});


app.listen(3001, () => console.log("BFF on 3001"));
