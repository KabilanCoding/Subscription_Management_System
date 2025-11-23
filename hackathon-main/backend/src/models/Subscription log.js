const mongoose = require('mongoose');

const subscriptionLogSchema = new mongoose.Schema({
    subscriptionId: {
        type: Number,
        required: true
    },
    currentStatus: {
        type: String,
        required: true
    },
    nextStatus: {
        type: String,
        required: true
    },
    action: {
        type: String,
        required: true
    },
    actionDate: {
        type: Date,
        required: true
    }
}, { timestamps: true });

module.exports = mongoose.model('SubscriptionLog', subscriptionLogSchema);
