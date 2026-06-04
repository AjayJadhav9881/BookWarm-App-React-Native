import User from '../models/User.js';
import jwt from 'jsonwebtoken';


export const protectRoute = async(req,res,next) =>
{
    try {
        // Get tokem
        const token = req.header("Authorization").replace("Bearer " , "");

        // deconde that token (verify the token)
        const decoded = jwt.verify(token , process.env.JWT_SECRET);

        // Find user
        const user = await User.findById(decoded.userId).select("-password");

        if(!user){
            return res.status(400).json({message : 'Token is not valid'});
        }


        req.user = user;

        next();   


    } catch (error) {
        console.error('Authentication error', error.message);
        res.status(401).json({message : 'Token is not valid'});
    }
}
