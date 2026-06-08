import express from 'express';
import { adminOnly, Protect } from '../middlewares/authMiddlewares.js';
import { exportTasksReport, exportUsersReport } from '../controllers/reportControllers.js';

const router = express.Router();

router.get("/export/tasks", Protect , adminOnly, exportTasksReport);
router.get("/export/users", Protect, adminOnly, exportUsersReport);
export default router;