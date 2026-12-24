import { ApiError } from '../../utils/helpers.js';

const GATEWAY_URL = 'https://sandbox.sslcommerz.com';

export const startPayment = async (order) => {
    const serverUrl = process.env.SERVER_URL || 'http://localhost:5000';
    const body = new URLSearchParams({
        store_id: process.env.SSL_STORE_ID,
        store_passwd: process.env.SSL_STORE_PASSWORD,
        total_amount: String(order.totalAmount),
        currency: 'BDT',
        tran_id: order.tranId,
        success_url: `${serverUrl}/api/payment/success`,
        fail_url: `${serverUrl}/api/payment/fail`,
        cancel_url: `${serverUrl}/api/payment/cancel`,
        cus_name: order.buyerName,
        cus_email: order.buyerEmail,
        cus_phone: order.buyerPhone,
        cus_add1: order.deliveryAddress,
        cus_city: order.deliveryDistrict,
        cus_postcode: '1000',
        cus_country: 'Bangladesh',
        shipping_method: 'Courier',
        ship_name: order.buyerName,
        ship_add1: order.deliveryAddress,
        ship_city: order.deliveryDistrict,
        ship_postcode: '1000',
        ship_country: 'Bangladesh',
        product_name: order.batchTitle,
        product_category: order.cropName,
        product_profile: 'physical-goods',
        num_of_item: '1',
    });

    const response = await fetch(`${GATEWAY_URL}/gwprocess/v4/api.php`, { method: 'POST', body });
    const result = await response.json();

    if (result.status !== 'SUCCESS' || !result.GatewayPageURL) {
        console.error('SSLCommerz init failed', result.failedreason);
        throw new ApiError(502, 'Could not start the payment. Please try again.');
    }
    return result.GatewayPageURL;
}

export const validatePayment = async (valId) => {
    const query = new URLSearchParams({
        val_id: valId,
        store_id: process.env.SSL_STORE_ID,
        store_passwd: process.env.SSL_STORE_PASSWORD,
        format: 'json',
    });
    const response = await fetch(`${GATEWAY_URL}/validator/api/validationserverAPI.php?${query}`);
    return response.json();
}
