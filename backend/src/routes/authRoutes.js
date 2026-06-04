import express from 'express'
import User from '../models/User.js'
import jwt from 'jsonwebtoken'

const router = express.Router();


const generateToken = (userId) =>{
    return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: "15d" });
}


router.post('/register' , async(req,res) =>{

    console.log("Hitting the api");
   
    try {
        const { email, username, password } = req.body;
        
    if(!email || !username || !password){
        return res.status(400).json({message : "All fields are required"});
    }

    if(password.length < 6)
    {
        return res.status(400).json({message : 'Password should be at least 6 characters long'});
    }

    if(username.length < 3)
    {
        return res.status(400).json({message : 'Username should be at least 3 characters long'});
    }


    // Check if the user already exists

    const exisistingEmail = await User.findOne({email});
    
    if(exisistingEmail){
        res.status(400).json({message : 'User with this email already exist'})
    }

    const exisistingUsername = await User.findOne({username});

    if(exisistingUsername)
    {
        res.status(400).json({message : 'Username is already exists'})
    }

    // Get random avatar images for profileImage from an api ( from dicebear.com)

    const profileImage = `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`;

    // We are setting the user to db
    const user = new User({
        email,
        username,
        password,
        profileImage
    })

    // next() in model means this call after that
    // Save to the db
    await user.save();


    // genrate the token
    const token = generateToken(user._id);

    // Now we want to send to the token to the user with some data also

    res.status(201).json({
        token,
        user : {
            id : user._id,
            username : user.username,
            email : user.email,
            profileImage : user.profileImage,
        },
    });
    } catch (error) {
        console.log('Error in register route' , error);
        res.status(500).json({message : 'Internal server error'})
    }
});


router.post('/login' , async(req,res) =>{
    
    try {
        const {email , password} = req.body;

        if(!email || !password)
        {
            return res.status(400).json({message : 'All fields are required'});
        }

        // check if the user is already exist or not
        const user = await User.findOne({email});

        if(!user){
            res.status(400).json({message : 'Invalid credentials'});
        }

        // check or compare the password

        const isPasswordCorrect = await user.comparePassword(password);

        if(!isPasswordCorrect){
            res.status(400).json({message : 'Invalid credentials'});
        }

        const token = generateToken(user._id);

        res.status(200).json({
            token,
            user : {
                id : user._id,
                email : user.email,
                username : user.username,
                profileImage : user.profileImage
            }
        })

    } catch (error) {
        console.log('error occured in login route', error);
        res.status(500).json({message : 'Internal server error'});
    }
})



export default router;