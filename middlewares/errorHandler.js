export const errorHandler = (err, req, res, next) => {
    if (res.headersSent) {
        next(err);
        return;
    }
    if (err.code === 11000) {
        res.status(409).send({ message: 'A record with this name already exists' });
        return;
    }
    if (err.name === 'ValidationError') {
        res.status(400).send({ message: Object.values(err.errors)[0].message });
        return;
    }
    const status = err.status || 500;
    if (status === 500) {
        console.error(err);
    }
    res.status(status).send({ message: status === 500 ? 'Something went wrong' : err.message });
}
