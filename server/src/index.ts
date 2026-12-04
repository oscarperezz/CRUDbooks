import express from "express";
import cors from "cors";
import { ExpressAuth } from "@auth/express";
import { env } from "./config/env";
import { authConfig } from "./config/auth";
import registerRoutes from "./routes/register.routes";
import bookRoutes from "./routes/book.routes";
import { errorHandler } from "./middleware/errorHandler";

const app = express();

app.set("trust proxy", true);

app.use(
  cors({
    origin: env.CLIENT_URL,
    credentials: true,
  })
);

// Auth.js routes (/auth/signin, /auth/signout, /auth/session, /auth/csrf, etc.)
app.use("/auth/*", ExpressAuth(authConfig));

app.use(express.json());

// Health check
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

// Routes
app.use("/api/register", registerRoutes);
app.use("/api/books", bookRoutes);

// Central error handler
app.use(errorHandler);

app.listen(env.PORT, () => {
  console.log(`Server running on http://localhost:${env.PORT}`);
});
