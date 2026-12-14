import express from "express";
import cors from "cors";
import healthcheckRoutes from "./routes/healthcheck.routes.js";
import authRoutes from "./routes/auth.routes.js";
import projectRoutes from "./routes/project.routes.js"
import taskRoutes from "./routes/task.routes.js"
import cookieParser from "cookie-parser";



const app = express();

//basics config
app.use(express.json({limit: "15kb"})); // Parse incoming request bodies in a middleware before your handlers, available under the req.body property
app.use(express.urlencoded({ extended: true ,limit: "15kb"})); // Parse incoming request bodies in a middleware before your handlers, available under the req.body property
app.use(express.static("public")); // Serve static files from the "public" directory
app.use(cookieParser())

//cors config
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "http://localhost:8000", // explicit allowlist
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
  }),
);


// routes 

app.use("/api/v1/healthcheck", healthcheckRoutes);
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/projects", projectRoutes)
app.use("/api/v1/tasks", taskRoutes)

// error middleware
// app.use((err,res, req, next))

export default app;
