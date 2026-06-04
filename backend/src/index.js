import express from 'express';
import "dotenv/config";
import authRoutes from './routes/authRoutes.js';
import bookRoute from './routes/bookRoute.js'
import { connectDb } from './lib/db.js';
import cors from 'cors';
import job from './lib/cron.js';

const app = express();

// Middleware
job.start();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());



// Routes here for authentications
app.use('/api/auth' , authRoutes);

// Routes for the books
app.use('/api/books' , bookRoute);


const PORT = process.env.PORT || 3000;
app.listen(PORT , () => {
    console.log(`Server is running on the PORT ${PORT}`)
    connectDb()
})