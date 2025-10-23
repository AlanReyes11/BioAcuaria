import express from "express";
import cors from "cors";
import authRoutes from "./routes/auth.routes.js";
import adminRoutes from "./routes/admin.routes.js";
import grupoRoutes from "./routes/group.routes.js";
import siteRoutes from "./routes/site.routes.js";
import challengeRoutes from "./routes/challenge.routes.js";

const app = express();

app.use(cors());
app.use(express.json());  

app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/group", grupoRoutes);
app.use("/api/site", siteRoutes);
app.use("/api/challenge", challengeRoutes);

app.get("/", (req, res) => {
  res.send("✅ API funcionando correctamente con Firebase Auth");
});

export default app;
