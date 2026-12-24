import mongoose from 'mongoose';

export async function connectToMongoDB() {
    try {
        await mongoose.connect(process.env.DB_URI, {
            dbName: process.env.DB_NAME || 'krishihaatdb',
        });
        console.log('You successfully connected to MongoDB!');
    } catch (err) {
        console.dir(err);
    }
}
