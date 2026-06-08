import Task from "../models/Task.js";
import User from "../models/User.js";
import bcrypt from "bcryptjs";


// @desc    Get user by ID
// @route   GET /api/users/:id
// @access  Private/Admin
const getUsers = async(req, res)=>{
    try{
        const users = await User.find({}).select("-password");
        // add lsit
        const userWithTaskCount = await Promise.all(users.map(async(user)=>{
            const pendingTasksCount = await Task.countDocuments({ assignedTo: user._id, status: "pending" });
            const inProgressTasksCount = await Task.countDocuments({ assignedTo: user._id, status: "in-progress" });
            const completedTasksCount = await Task.countDocuments({ assignedTo: user._id, status: "completed" });
            return {
                ...user._doc,
                pendingTasksCount,
                inProgressTasksCount,
                completedTasksCount,
            };
        }))
        res.status(200).json(userWithTaskCount);
    }
    catch(error){
        return res.status(500).json({ message: "Server error", error: error.message });
    }
}

// @desc    Delete user
// @route   DELETE /api/users/:id
// @access  Private/Admin
const deleteUser = async(req, res)=>{
    try{}
    catch(error){
        return res.status(500).json({ message: "Server error", error: error.message });
    }
}

// @desc    Get user by ID
// @route   GET /api/users/:id
// @access  Private/Admin   
const getUserById = async(req, res)=>{
    try{

        const user = await User.findById(req.params.id).select("-password");
        if(!user){
            return res.status(404).json({ message: "User not found" });
        }

        res.status(200).json(user);
    }
    catch(error){
        return res.status(500).json({ message: "Server error", error: error.message });
    }
}

export { getUsers, deleteUser, getUserById };