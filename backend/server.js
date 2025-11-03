import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import authRouter from './src/routes/authRoutes.js';
import urlRouter from './src/routes/urlRoutes.js';
import dotenv from 'dotenv';
import { connectDB } from './src/utils/db.js';
dotenv.config();

const app = express();
app.use(express.json());
app.use(cors({
    origin: 'http://localhost:5173', 
    credentials: true 
}));
app.use(cookieParser());
const PORT = process.env.PORT || 3000;


app.use('/api/auth',authRouter)
app.use('/api/url',urlRouter)


const server = async()=>{
    await connectDB();
    app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
  });

}

server();