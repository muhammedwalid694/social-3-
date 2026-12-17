import cors from "cors";
import express from "express";
import { errorHandler, notFound } from "./middlewares/error.middleware";
import authRoutes from "./modules/auth/auth.routes";
import commentsRoutes from "./modules/comments/comments.routes";
import notificationsRoutes from "./modules/notifications/notifications.routes";
import postsRoutes from "./modules/posts/posts.routes";

const app = express();
app.use(cors());
app.use(express.json());

app.get("/", (_req, res) => {
  res.json({ success: true, message: "Social App API is running" });
});

app.use("/api/auth", authRoutes);
app.use("/api/posts", postsRoutes);
app.use("/api/comments", commentsRoutes);
app.use("/api/notifications", notificationsRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
