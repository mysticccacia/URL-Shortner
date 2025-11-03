import User from "../models/User.js";
import { generateToken } from "../utils/token.js";
import bcrypt from "bcrypt";

const register = async(req, res) => {
   try {
     const {fullName, email, password} = req.body;
    const user = await User.findOne({email});
    if(user){
        return res.status(400).json({message:'User already exists'});
    }
    const hashedPassword = await bcrypt.hash(password,10);
    const newUser = new User({
        fullName,
        email,
        password:hashedPassword,
    });

    const token = await generateToken(newUser._id);
    res.cookie('token', token, {
        httpOnly: true,     
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000 
    });
    
    await newUser.save();
    return res.status(200).json({success:true,message:'User registered successfully'});

   } catch (error) {
    console.error("Error in user registration:", error);
    return res.status(500).json({message:'Server error'});
   }
}

const signIn = async(req, res) => {
try {
    const {email, password} = req.body;
    const user = await User.findOne({email});
    if(!user){
        return res.status(400).json({success:false,message:'Invalid credentials'});
    }
    const isMatch = await bcrypt.compare(password, user.password);
    if(!isMatch){
        return res.status(400).json({success:false,message:'Invalid credentials'});
    }
    const token = await generateToken(user._id);
    res.cookie('token', token, {
        httpOnly: true,     
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000 
    });
    
    return res.status(200).json({success:true,message:'User signed in',user:{_id:user._id, fullName:user.fullName, email:user.email, role:user.role}});
} catch (error) {
   console.error("❌ Login Error:", error.message);
    return res.status(500).json({success:false,error:error.message});
}
}

const signOut = async(req, res) => {
    res.clearCookie('token');
    return res.status(200).json({message:'User signed out'});
}


const getUserDetails= async(req, res) => {
    try {
        const userId = req.user._id;
        const user = await User.findById(userId).select('-password');
        if(!user){
            return res.status(404).json({message:'User not found'});
        }
        return res.status(200).json({user});
    } catch (error) {
        console.error("Error fetching user details:", error);
        return res.status(500).json({message:'Server error'});
    }
}

export {register, signIn, signOut,getUserDetails};