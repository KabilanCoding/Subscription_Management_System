const mongoose = require('mongoose');

const subscriptionSchema = new mongoose.Schema({
    subscriptionId: {
        type: Number,
        required: true,
        unique: true
    },
    subscriptionType: {
        type: String,
        required: true
    },
    productId: {
        type: Number,
        required: true
    },
    userId: {
        type: Number,
        required: true
    },
    status: {
        type: String,
        required: true
    },
    startDate: {
        type: Date,
        required: true
    },
    lastBilledDate: {
        type: Date
    },
    lastRenewedDate: {
        type: Date
    },
    terminatedDate: {
        type: Date
    },
    graceTime: {
        type: Number
    }
}, { timestamps: true });

module.exports = mongoose.model('Subscription', subscriptionSchema);
