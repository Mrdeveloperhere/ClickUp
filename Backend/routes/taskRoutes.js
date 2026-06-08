import express from 'express';
import { Protect, adminOnly } from '../middlewares/authMiddlewares.js';
import { createTask, deleteTask, getDashboard, getTaskById, getTasks, getUserDashboardData, updateTask, updateTaskChecklist, updateTaskStatus } from '../controllers/taskControllers.js';

const router = express.Router();

router.get("/dashboard", Protect,  getDashboard);
router.get("/user-dashboard", Protect, getUserDashboardData);
router.get("/", Protect, getTasks);
router.get("/:id", Protect, getTaskById);
router.post("/", Protect, adminOnly, createTask);
router.put("/:id", Protect, updateTask);
router.delete("/:id", Protect, adminOnly, deleteTask);  
router.put("/:id/status", Protect, updateTaskStatus);
router.put("/:id/todo", Protect, updateTaskChecklist);
export default router;