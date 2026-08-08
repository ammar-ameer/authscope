import express from 'express';
import { connectDb } from './config/database';
import authRoutes from './routes/auth.routes';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(express.json()); 
app.use(express.urlencoded({ extended: true })); 

app.use('/auth', authRoutes);

const start = async () => {
    try {
        await connectDb();
        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });
    } catch (error) {
        console.error('Failed to start server:', error);
        process.exit(1);
    }
};

start();