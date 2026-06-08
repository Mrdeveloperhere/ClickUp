import 'dotenv/config';
import express from "express";
import cors from "cors";
import path from "path";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import taskRoutes from "./routes/taskRoutes.js";
import reportRoutes from "./routes/reportRoutes.js";

const app = express();

// Middleware to handle CORS
app.use (
    cors({
        origin : process.env.CLIENT_URL || "*",
        methods : ["GET", "POST", "PUT", "DELETE"],
        allowedHeaders : ["Content-Type", "Authorization"],
    })
);

// MIddleware
app.use(express.json());


// Connect to MongoDB
connectDB();

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/tasks", taskRoutes);
 app.use("/api/reports", reportRoutes);


 // server uploads folder as static
app.use("/uploads", express.static(path.join(path.resolve(), "uploads")));

// Serve start
const PORT = process.env.PORT || 8000;
app.listen(PORT, () =>
    console.log(`Server is running on port localhost:${PORT}`));