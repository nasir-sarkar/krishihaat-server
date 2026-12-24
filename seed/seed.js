import 'dotenv/config';
import mongoose from 'mongoose';
import { hashPassword } from 'better-auth/crypto';
import { connectToMongoDB } from '../config/db.js';
import User from '../modules/user/user.model.js';
import Crop from '../modules/crop/crop.model.js';
import Batch from '../modules/batch/batch.model.js';
import Order from '../modules/order/order.model.js';
import Payment from '../modules/payment/payment.model.js';
import { batches, buyers, crops, operators, orders } from './seed.data.js';

const password = process.env.SEED_PASSWORD || 'Krishi123';
const admin = { name: 'KrishiHaat Admin', email: 'admin@krishihaat.com', phone: '01700000000', district: 'Dhaka', address: 'Karwan Bazar, Dhaka' };

const daysFromNow = (days) => {
    const date = new Date(Date.now() + days * 86400000).toLocaleDateString('en-CA', { timeZone: 'Asia/Dhaka' });
    return new Date(`${date}T23:59:59+06:00`);
}

const createAccount = async (profile, role) => {
    const user = await User.create({
        emailVerified: true,
        isVerified: false,
        ...profile,
        role,
        createdAt: new Date(),
    }).then((doc) => doc.toObject());
    await mongoose.connection.collection('account').insertOne({
        userId: user._id,
        accountId: user._id.toString(),
        providerId: 'credential',
        password: await hashPassword(password),
        createdAt: new Date(),
        updatedAt: new Date(),
    });
    return user;
}

const clearData = async () => {
    const emails = [admin, ...operators, ...buyers].map((person) => person.email);
    const existing = await mongoose.connection.collection('user').find({ email: { $in: emails } }).toArray();
    const ids = existing.map((user) => user._id);
    await Promise.all([
        mongoose.connection.collection('account').deleteMany({ userId: { $in: ids } }),
        mongoose.connection.collection('session').deleteMany({ userId: { $in: ids } }),
        mongoose.connection.collection('user').deleteMany({ _id: { $in: ids } }),
        Crop.deleteMany({}),
        Batch.deleteMany({}),
        Order.deleteMany({}),
        Payment.deleteMany({}),
    ]);
}

const run = async () => {
    await connectToMongoDB();
    await clearData();

    await createAccount(admin, 'admin');
    const operatorDocs = [];
    for (const operator of operators) {
        operatorDocs.push(await createAccount(operator, 'operator'));
    }
    const buyerDocs = [];
    for (const buyer of buyers) {
        buyerDocs.push(await createAccount(buyer, 'user'));
    }

    const cropDocs = await Crop.insertMany(crops);
    const batchByKey = new Map();

    for (const item of batches) {
        const crop = cropDocs.find((doc) => doc.name === item.crop);
        const operator = operatorDocs[item.operator];
        const batch = await Batch.create({
            cropId: crop._id,
            cropName: crop.name,
            category: crop.category,
            title: item.title,
            description: `${crop.description} Grown by ${operator.farmName} in ${item.district}. Sorted at the farm, packed in ventilated crates or food-grade sacks and sent out right after harvest.`,
            image: crop.image,
            district: item.district,
            harvestDate: daysFromNow(item.days),
            totalKg: item.totalKg,
            availableKg: item.totalKg,
            pricePerKg: item.price,
            minOrderKg: item.min,
            deliveryCharge: item.delivery,
            status: item.status || 'open',
            operatorName: operator.name,
            operatorEmail: operator.email,
            farmName: operator.farmName,
        });
        batchByKey.set(item.key, batch);
    }

    for (const [index, item] of orders.entries()) {
        const batch = batchByKey.get(item.batch);
        const buyer = buyerDocs[item.buyer];
        const cancelled = batch.status === 'cancelled';
        const status = item.failed ? 'failed' : batch.status === 'open' ? 'confirmed' : batch.status;
        const paymentStatus = item.failed ? 'unpaid' : cancelled ? 'refund_pending' : 'paid';
        const totalAmount = item.kg * batch.pricePerKg + batch.deliveryCharge;
        const tranId = `KHSEED${Date.now()}${index}`;

        const order = await Order.create({
            batchId: batch._id,
            batchTitle: batch.title,
            cropName: batch.cropName,
            image: batch.image,
            harvestDate: batch.harvestDate,
            operatorEmail: batch.operatorEmail,
            farmName: batch.farmName,
            buyerName: buyer.name,
            buyerEmail: buyer.email,
            buyerPhone: buyer.phone,
            deliveryAddress: buyer.address,
            deliveryDistrict: buyer.district,
            quantityKg: item.kg,
            pricePerKg: batch.pricePerKg,
            deliveryCharge: batch.deliveryCharge,
            totalAmount,
            status,
            paymentStatus,
            tranId,
            rating: item.rating,
            review: item.review,
            reviewedAt: item.rating ? new Date() : undefined,
        });

        await Payment.create({
            orderId: order._id,
            batchId: batch._id,
            tranId,
            valId: item.failed ? undefined : `SEEDVAL${index}`,
            amount: totalAmount,
            status: item.failed ? 'FAILED' : 'VALID',
            cardType: item.card,
            buyerEmail: buyer.email,
            operatorEmail: batch.operatorEmail,
            cropName: batch.cropName,
        });

        if (!item.failed && !cancelled) {
            await Batch.updateOne({ _id: batch._id }, { $inc: { availableKg: -item.kg } });
        }
    }

    console.log(`Seeded ${cropDocs.length} crops, ${batches.length} batches and ${orders.length} orders`);
    console.log(`Admin: ${admin.email} / ${password}`);
    console.log(`Operator: ${operators[0].email} / ${password}`);
    console.log(`Buyer: ${buyers[0].email} / ${password}`);
    await mongoose.disconnect();
}

run();
