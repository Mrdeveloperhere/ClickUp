import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";


// Generate JWT token
const generateToken = (userId) => {
    return jwt.sign({ id : userId }, process.env.JWT_SECRET, { expiresIn: '30d' });
};

// @desc    Register a new user
// @route   POST /api/auth/signup
// @access  Public
export const Signup  = async (req, res) => {
   try{
     const { name, email, password, profileImageUrl, adminInviteToken } = req.body;

      if (!name || !email || !password) {
          return res.status(400).json({ message: "Name, email, and password are required" });
      }

     // check if user already exists
     const userExists = await  User.findOne({ email });
     if (userExists) {
        return res.status(400).json({ message: "User already exists" });
     }
     // determine user role ba: admin if  correct token is provided otherwise user
        let role = "member";
        if ( adminInviteToken && adminInviteToken === process.env.ADMIN_INVITE_TOKEN) {

            role = "admin";
        }
        // hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        // create user

        const user = await User.create({
            name,
            email,
            password: hashedPassword,
            profileImageUrl,
            role,
        });
        // return success response with token
        res.status(201).json({
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            profileImageUrl: user.profileImageUrl,
            token: generateToken(user._id),
            message: "User registered successfully",
        });
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
};


// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
export const Login = async (req, res) => {
    try {
         const { email, password } = req.body;
         
         const user = await User.findOne({ email });
        if (!user){
            return res.status(400).json({ message: "Invalid email " });
        }   

        //compare password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: "Invalid password" });
        }
        // return success response with token
         res.status(200).json({
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            profileImageUrl: user.profileImageUrl,
            token: generateToken(user._id),
            message: "Login successful",
        });

    }
    catch (error) {
        return res.status(500).json({ message: "Server error", error: error.message });
        
    }
};

// @desc    Get user profile
// @route   GET /api/auth/profile
// @access  Private
export const getUserProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select("-password");
        if(!user){
            return res.status(404).json({ message: "User not found" });
        }
        res.status(200).json(user);
    } catch (error) {
        return res.status(500).json({ message: "Server error", error: error.message });
    }
};

// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private
export const updateUserProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
         
        if (!user){
            return res.status(404).json({ message: "User not found" });
        }

        user.name = req.body.name || user.name;
        user.email = req.body.email || user.email;
        user.profileImageUrl = req.body.profileImageUrl || user.profileImageUrl;
        
        // if password is being updated, hash the new password
        
        if (req.body.password) {
            const salt = await bcrypt.genSalt(10);
            user.password = await bcrypt.hash(req.body.password, salt);
        }

        const updatedUser = await user.save();
        res.status(200).json({
            _id: updatedUser._id,
            name: updatedUser.name,
            email: updatedUser.email,
            role: updatedUser.role,
            profileImageUrl: updatedUser.profileImageUrl,
            token: generateToken(updatedUser._id),
            message: "Profile updated successfully",
        });
    } 
    catch (error) {
        return res.status(500).json({ message: "Server error", error: error.message });
    }
};
