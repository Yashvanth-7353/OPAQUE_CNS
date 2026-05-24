import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import session from 'express-session';
import dotenv from 'dotenv';
import dhRoutes from './routes/dhRoutes.js';

dotenv.config();

const app = express();

// Security and Logging Middlewares
app.use(helmet());
app.use(morgan('dev'));

// CORS configuration (Restrict this to your Next.js domain in production)
app.use(cors({
    origin: 'http://localhost:3000', 
    credentials: true 
}));

// Body Parsing Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Session Setup
app.use(session({
    secret: process.env.SESSION_SECRET || 'default_secret',
    resave: false,
    saveUninitialized: true,
    cookie: { 
        secure: process.env.NODE_ENV === 'production',
        httpOnly: true 
    }
}));

// Basic Health Check Route
app.get('/api/health', (req, res) => {
    res.status(200).json({ status: 'success', message: 'OPAQUE API is running smoothly.' });
});
app.use('/api/dh', dhRoutes);

// TODO: Import and mount standard routes here

export default app;
