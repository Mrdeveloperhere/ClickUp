import jwt from "jsonwebtoken";
import User from "../models/User.js";

// Middleware to protect routes
const Protect = async (req, res, next)=> {
    try{
        let token= req.headers.authorization;
        if ( token && token.startsWith("Bearer") ) {
            token = token.split(" ")[1];
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            req.user = await User.findById(decoded.id).select("-password");
            next();
        } else {
            return res.status(401).json({ message: "Not authorized, no token" });
        }
    }
    catch (error) {
        return res.status(500).json({ message: "Server error", error: error.message });
    }
};



// Middleware  for admin

const adminOnly = (req, res, next) =>{
     if (req.user && req.user.role === "admin") {
        next();
     }
    else {  
            return res.status(403).json({ message: "Forbidden, admin only" });
        }
};


export { adminOnly , Protect};