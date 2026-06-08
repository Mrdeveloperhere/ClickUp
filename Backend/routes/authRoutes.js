import express from 'express';
import { Signup, Login, getUserProfile, updateUserProfile } from '../controllers/authControllers.js';
import  Upload  from '../middlewares/uploadMiddlewares.js';

import { Protect } from '../middlewares/authMiddlewares.js';
const router = express.Router();

// @route   POST api/auth/signup
// @desc    Register a new user
// @access  Public
router.post('/signup', Signup);

// @route   POST api/auth/login
// @desc    Authenticate user & get token
// @access  Public
router.post('/login', Login);

router.get("/profile", Protect, getUserProfile);
router.put("/profile", Protect, updateUserProfile);


// @desc    Get user profile uploaded file
// @route   GET /api/auth/profile
// @access  Private
router.post("/upload-image", Upload.single("image"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: "No file uploaded" });
  }

  const imageUrl = `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`;

  res.status(200).json({ imageUrl });
});

export default router;
