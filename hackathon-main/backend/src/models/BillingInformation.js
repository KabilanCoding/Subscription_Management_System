const mongoose = require('mongoose');

const billingInformationSchema = new mongoose.Schema({
    billingId: {
        type: Number,
        required: true,
        unique: true
    },
    subscriptionId: {
        type: Number,
        required: true
    },
    amount: {
        type: Number,
        required: true
    },
    billingDate: {
        type: Date,
        required: true
    },
    paymentStatus: {
        type: String,
        required: true
    }
}, { timestamps: true });

module.exports = mongoose.model('BillingInformation', billingInformationSchema);
