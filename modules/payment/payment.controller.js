import { confirmPayment, findAllPayments, findMyPayments, markUnsuccessful } from './payment.service.js';

const clientUrl = () => process.env.CLIENT_URL || 'http://localhost:3000';

const redirectTo = (res, page, order) => {
    const params = new URLSearchParams();
    if (order) {
        params.set('tran_id', order.tranId);
        params.set('batch', order.batchId.toString());
    }
    res.redirect(303, `${clientUrl()}/payment/${page}?${params}`);
}

export const paymentSuccess = async (req, res) => {
    const tranId = String(req.body?.tran_id || '');
    const valId = String(req.body?.val_id || '');
    const { outcome, order } = await confirmPayment(tranId, valId);
    redirectTo(res, outcome, order);
}

export const paymentFail = async (req, res) => {
    const order = await markUnsuccessful(String(req.body?.tran_id || ''), 'FAILED');
    redirectTo(res, 'fail', order);
}

export const paymentCancel = async (req, res) => {
    const order = await markUnsuccessful(String(req.body?.tran_id || ''), 'CANCELLED');
    redirectTo(res, 'cancel', order);
}

export const getMyPayments = async (req, res) => {
    const result = await findMyPayments(req.user.email);
    res.send(result);
}

export const getAdminPayments = async (req, res) => {
    const result = await findAllPayments(req.query.status);
    res.send(result);
}
