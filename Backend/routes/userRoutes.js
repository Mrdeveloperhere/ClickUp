import express from "express";
import { getUserProfile } from "../controllers/authControllers.js";
import { getUserById, deleteUser, getUsers} from "../controllers/userControllers.js";
import { adminOnly , Protect } from "../middlewares/authMiddlewares.js";

const router = express.Router();
// @desc    Get user profile
// @route   GET /api/users/profile
// @access  Private
router.get("/", Protect, getUserProfile, adminOnly); 
router.get("/:id", Protect, getUserById);
router.delete("/:id", Protect, deleteUser, adminOnly);

export default router;