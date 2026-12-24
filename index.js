import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import { connectToMongoDB } from './config/db.js';
import { errorHandler } from './middlewares/errorHandler.js';
import userRoutes from './modules/user/user.route.js';
import cropRoutes from './modules/crop/crop.route.js';
import batchRoutes from './modules/batch/batch.route.js';
import orderRoutes from './modules/order/order.route.js';
import paymentRoutes from './modules/payment/payment.route.js';
import statsRoutes from './modules/stats/stats.route.js';
import aiRoutes from './modules/ai/ai.route.js';

const app = express();
const port = process.env.PORT || 5000;

app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: false }));
app.use(cors({
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
}));

await connectToMongoDB();

app.get('/', (req, res) => {
    res.send('krishi haat is open')
})

app.use('/api', userRoutes, cropRoutes, batchRoutes, orderRoutes, paymentRoutes, statsRoutes, aiRoutes);

app.use((req, res) => {
    res.status(404).send({ message: 'Route not found' });
})

app.use(errorHandler);

app.listen(port, () => {
    console.log(`krishi haat is running on port ${port}`)
})

export default app;
