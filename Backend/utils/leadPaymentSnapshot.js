const PaymentRecord = require("../models/PaymentRecord");
const Booking = require("../models/Booking");

const CONFIRMED_STATUSES = new Set([
    "UNASSIGNED",
    "ASSIGNED",
    "TRIP_STARTED",
    "COMPLETED",
    "CONFIRMED",
]);

const round2 = (n) => Math.round((Number(n) || 0) * 100) / 100;

const isLeadConfirmed = (lead) =>
    Boolean(lead?.booking) || CONFIRMED_STATUSES.has(String(lead?.status || "").toUpperCase());

const getLeadPaymentSnapshot = async (lead) => {
    if (!isLeadConfirmed(lead)) return null;

    const leadId = lead._id || lead.id;
    const records = await PaymentRecord.find({ lead: leadId, isVoid: false })
        .select("amount paymentMethod transactionReference paymentDate paidTo")
        .sort({ paymentDate: 1, createdAt: 1 })
        .lean();
    const amountPaid = round2(records.reduce((sum, row) => sum + (Number(row.amount) || 0), 0));

    let totalAmount = round2(lead.paymentConfig?.totalAmount || 0);
    const bookingId = lead.booking?._id || lead.booking;
    if (bookingId) {
        const booking =
            lead.booking && typeof lead.booking === "object" && lead.booking.totalAmount != null
                ? lead.booking
                : await Booking.findById(bookingId).select("totalAmount totalReceived").lean();
        if (booking) totalAmount = round2(booking.totalAmount || totalAmount);
    }

    const amountPending = Math.max(0, round2(totalAmount - amountPaid));
    let paymentStatus = "UNPAID";
    if (amountPaid > 0 && amountPaid + 0.001 >= totalAmount && totalAmount > 0) {
        paymentStatus = "PAID";
    } else if (amountPaid > 0) {
        paymentStatus = "PARTIALLY_PAID";
    }

    return {
        totalAmount,
        amountPaid,
        amountPending,
        paymentStatus,
        records: records.map((row) => ({
            amount: round2(row.amount),
            paymentMethod: row.paymentMethod || "",
            transactionReference: row.transactionReference || "",
            paymentDate: row.paymentDate || null,
            paidTo: row.paidTo || "",
        })),
    };
};

const formatPaymentRecords = (records = []) =>
    (Array.isArray(records) ? records : [])
        .map((row) => {
            const bits = [
                `Rs ${Number(row.amount || 0).toFixed(2)}`,
                row.paymentMethod || "",
                row.transactionReference ? `Txn ${row.transactionReference}` : "",
            ].filter(Boolean);
            return bits.join(" · ");
        })
        .filter(Boolean)
        .join(" | ");

module.exports = {
    CONFIRMED_STATUSES,
    isLeadConfirmed,
    getLeadPaymentSnapshot,
    formatPaymentRecords,
};
