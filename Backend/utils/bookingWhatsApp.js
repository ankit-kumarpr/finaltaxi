const { formatTravelDate } = require("./travelDates");
const { smsText } = require("./msg91");
const { enqueueMessage } = require("./messageQueue");
const { getWhatsAppConfig } = require("./whatsapp");
const { getLeadCompany } = require("./leadCompany");

const bookingIdOf = (booking, lead) =>
    smsText(booking?.uniqueId || booking?.code || lead?.uniqueId || lead?.code, "");

const pickupDate = (booking) => {
    const date = formatTravelDate(booking?.travelDate);
    return date === "—" ? "-" : date;
};

const companyPhone = async (leadId) => {
    try {
        const company = await getLeadCompany(leadId);
        return smsText(company?.phone, "7465999000");
    } catch {
        return "7465999000";
    }
};

const queueWhatsApp = async ({
    leadId,
    userId,
    title,
    templateKey,
    templateName,
    mobile,
    parameters,
    document,
}) =>
    enqueueMessage({
        channel: "WHATSAPP",
        to: mobile,
        templateKey,
        title,
        leadId,
        userId,
        payload: { templateName, parameters, ...(document ? { document } : {}) },
    });

const queueBookingConfirmedWhatsApp = async (booking, { leadId, userId } = {}) => {
    const config = await getWhatsAppConfig();
    return queueWhatsApp({
        leadId: leadId || booking?.lead,
        userId,
        title: "Booking confirmation WhatsApp",
        templateKey: "bookingConfirmed",
        templateName: config.templates.bookingConfirmed,
        mobile: booking?.customerPhone,
        parameters: {
            custmor_name: booking?.customerName,
            booking_id: bookingIdOf(booking),
            pickup_location: booking?.pickupAddress,
            drop_location: booking?.dropAddress,
            pickup_date: pickupDate(booking),
            pickup_time: booking?.pickupTime,
            vehicle_type: booking?.vehicleType,
            trip_type: booking?.travelType,
        },
        document: {
            kind: "boardingPass",
            bookingId: String(booking?._id || ""),
            filename: `${bookingIdOf(booking) || "boarding-pass"}.pdf`,
        },
    });
};

const queueDriverDetailsWhatsApp = async ({ booking, driver, vehicle, leadId, userId }) => {
    const config = await getWhatsAppConfig();
    return queueWhatsApp({
        leadId: leadId || booking?.lead,
        userId,
        title: "Driver details WhatsApp",
        templateKey: "driverDetails",
        templateName: config.templates.driverDetails,
        mobile: booking?.customerPhone,
        parameters: {
            customer_name: booking?.customerName,
            driver_name: driver?.name,
            driver_mobile: driver?.phone,
            cab_number: vehicle?.vehicleNumber,
            booking_id: bookingIdOf(booking),
        },
    });
};

const queueBookingCancelledWhatsApp = async ({ lead, booking, userId }) => {
    const config = await getWhatsAppConfig();
    return queueWhatsApp({
        leadId: lead?._id,
        userId,
        title: "Booking cancellation WhatsApp",
        templateKey: "bookingCancelled",
        templateName: config.templates.bookingCancelled,
        mobile: booking?.customerPhone || lead?.phone,
        parameters: {
            customer_name: booking?.customerName || lead?.name,
            booking_id: bookingIdOf(booking, lead),
            pickup_date: pickupDate(booking),
            company_phone: await companyPhone(lead?._id),
        },
    });
};

const queueTripCancelledWhatsApp = async ({ lead, booking, driver, userId }) => {
    const config = await getWhatsAppConfig();
    return queueWhatsApp({
        leadId: lead?._id,
        userId,
        title: "Trip cancellation WhatsApp",
        templateKey: "tripCancelled",
        templateName: config.templates.tripCancelled,
        mobile: driver?.phone,
        parameters: {
            driver_name: driver?.name,
            booking_id: bookingIdOf(booking, lead),
            customer_name: booking?.customerName || lead?.name,
            pickup_location: booking?.pickupAddress,
        },
    });
};

const queueInvoiceWhatsApp = async (invoice, { leadId, userId, mobile } = {}) => {
    const config = await getWhatsAppConfig();
    if (!config.templates.invoice) {
        return { queued: false, sent: false, reason: "Invoice WhatsApp template is not configured in API Keys" };
    }
    const amount = Number(invoice?.amountDue ?? invoice?.grandTotal);
    return queueWhatsApp({
        leadId: leadId || invoice?.lead,
        userId,
        title: "Invoice WhatsApp",
        templateKey: "invoice",
        templateName: config.templates.invoice,
        mobile: mobile || invoice?.customerPhone,
        parameters: {
            customer_name: invoice?.customerName,
            invoice_no: invoice?.uniqueId || invoice?.code,
            payable_amount: Number.isFinite(amount) ? String(Math.round(amount)) : "0",
        },
        document: {
            kind: "invoice",
            invoiceId: String(invoice?._id || ""),
            filename: `${invoice?.uniqueId || invoice?.code || "invoice"}.pdf`,
        },
    });
};

const queuePaymentWhatsApp = async ({ lead, amount, shortUrl, userId, mobile } = {}) => {
    const config = await getWhatsAppConfig();
    if (!config.templates.payment) {
        return { queued: false, sent: false, reason: "Payment WhatsApp template is not configured in API Keys" };
    }
    return queueWhatsApp({
        leadId: lead?._id,
        userId,
        title: "Payment WhatsApp",
        templateKey: "payment",
        templateName: config.templates.payment,
        mobile: mobile || lead?.phone,
        parameters: {
            customer_name: lead?.name,
            payable_amount: Number.isFinite(Number(amount)) ? String(Math.round(Number(amount))) : "0",
            payment_link: shortUrl || "",
        },
    });
};

const queueTripCompletedWhatsApp = async ({ lead, booking, userId }) => {
    const config = await getWhatsAppConfig();
    const amount = Number(booking?.totalAmount);
    return queueWhatsApp({
        leadId: lead?._id || booking?.lead,
        userId,
        title: "Trip completed WhatsApp",
        templateKey: "tripCompleted",
        templateName: config.templates.tripCompleted,
        mobile: booking?.customerPhone || lead?.phone,
        parameters: {
            customer_name: booking?.customerName || lead?.name,
            booking_id: bookingIdOf(booking, lead),
            pickup_location: booking?.pickupAddress,
            drop_location: booking?.dropAddress,
            payable_amount: Number.isFinite(amount) ? String(Math.round(amount)) : "0",
        },
    });
};

module.exports = {
    queueBookingConfirmedWhatsApp,
    queueDriverDetailsWhatsApp,
    queueBookingCancelledWhatsApp,
    queueTripCancelledWhatsApp,
    queueTripCompletedWhatsApp,
    queueInvoiceWhatsApp,
    queuePaymentWhatsApp,
};
