const LEAD_KINDS = ["INQUIRY", "CONFIRM"];

const missingLeadKind = {
    $or: [
        { leadKind: { $exists: false } },
        { leadKind: null },
        { leadKind: "" },
        { leadKind: { $nin: LEAD_KINDS } },
    ],
};

const inferredConfirm = {
    $and: [
        missingLeadKind,
        {
            $or: [
                { paymentConfig: { $ne: null } },
                { paymentRequest: { $ne: null } },
                { booking: { $ne: null } },
            ],
        },
    ],
};

const resolveLeadKind = (doc = {}) => {
    const kind = String(doc.leadKind || "")
        .trim()
        .toUpperCase();
    if (LEAD_KINDS.includes(kind)) return kind;
    if (doc.paymentConfig || doc.paymentRequest || doc.booking) return "CONFIRM";
    return "INQUIRY";
};

const applyLeadKindFilter = (filter, leadKind) => {
    const kind = String(leadKind || "")
        .trim()
        .toUpperCase();
    if (!LEAD_KINDS.includes(kind)) return;

    if (kind === "CONFIRM") {
        filter.$and = [
            ...(filter.$and || []),
            { $or: [{ leadKind: "CONFIRM" }, inferredConfirm] },
        ];
        return;
    }

    filter.$and = [
        ...(filter.$and || []),
        {
            $or: [
                { leadKind: "INQUIRY" },
                {
                    $and: [
                        missingLeadKind,
                        { paymentConfig: null },
                        { paymentRequest: null },
                        { booking: null },
                    ],
                },
            ],
        },
    ];
};

const deriveListPaymentStatus = (doc, receivedFromRecords = 0) => {
    if (doc.booking?.paymentStatus) return String(doc.booking.paymentStatus).toUpperCase();

    const total =
        Number(doc.booking?.totalAmount) ||
        Number(doc.paymentConfig?.totalAmount) ||
        Number(doc.acceptedQuotation?.grandTotal) ||
        Number(doc.quotationAmount) ||
        0;
    let received = Number(doc.booking?.totalReceived) || Number(receivedFromRecords) || 0;
    if (
        received <= 0 &&
        String(doc.paymentRequest?.status || "").toUpperCase() === "PAID"
    ) {
        received = Number(doc.paymentRequest.amount) || 0;
    }

    const hasPaymentSetup = Boolean(doc.paymentConfig || doc.paymentRequest || received > 0);
    if (!hasPaymentSetup) return null;
    if (received <= 0) return "UNPAID";
    if (total > 0 && received + 0.001 >= total) return "PAID";
    if (total > 0 && received > 0) return "PARTIALLY_PAID";
    return received > 0 ? "PARTIALLY_PAID" : "UNPAID";
};

module.exports = {
    LEAD_KINDS,
    resolveLeadKind,
    applyLeadKindFilter,
    deriveListPaymentStatus,
};
