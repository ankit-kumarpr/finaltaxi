const INCLUSIVE = "INCLUSIVE";
const EXCLUSIVE = "EXCLUSIVE";

const normalizeInclusion = (raw) => {
    const value = String(raw || "")
        .trim()
        .toUpperCase();
    if (value === INCLUSIVE || value === EXCLUSIVE) return value;
    if (value === "INCLUSIVE FEE" || value === "INCLUDED") return INCLUSIVE;
    if (value === "EXCLUSIVE FEE") return EXCLUSIVE;
    return "";
};

const resolveInclusion = (mode, amount) => {
    const normalized = normalizeInclusion(mode);
    if (normalized) return normalized;
    return Number(amount) > 0 ? EXCLUSIVE : INCLUSIVE;
};

const billableCharge = (mode, amount) => {
    if (resolveInclusion(mode, amount) === INCLUSIVE) return 0;
    const n = Number(amount);
    return Number.isFinite(n) && n > 0 ? Math.round(n * 100) / 100 : 0;
};

const chargeDocumentLabel = (mode, amount, formatMoney) => {
    const inclusion = resolveInclusion(mode, amount);
    if (inclusion === INCLUSIVE) return "Inclusive";
    const n = Number(amount) || 0;
    if (n > 0) return typeof formatMoney === "function" ? formatMoney(n) : String(n);
    return "Exclusive";
};

const invoiceFeeValue = (mode, amount) => {
    const inclusion = resolveInclusion(mode, amount);
    if (inclusion === INCLUSIVE) return "Inclusive";
    const n = Number(amount) || 0;
    if (n > 0) return String(n);
    return "Exclusive";
};

const parseInvoiceFee = (value) => {
    const raw = String(value ?? "").trim();
    if (!raw || raw === "—" || raw === "-") {
        return { inclusion: INCLUSIVE, amount: 0 };
    }
    const lower = raw.toLowerCase();
    if (lower === "inclusive") return { inclusion: INCLUSIVE, amount: 0 };
    if (lower === "exclusive") return { inclusion: EXCLUSIVE, amount: 0 };
    const n = Number(String(raw).replace(/[^\d.]/g, ""));
    if (Number.isFinite(n) && n > 0) return { inclusion: EXCLUSIVE, amount: n };
    return { inclusion: EXCLUSIVE, amount: 0 };
};

const applyChargePair = (target, body = {}, existing = {}, amountKey, modeKey) => {
    const hasAmount = body[amountKey] !== undefined;
    const hasMode = body[modeKey] !== undefined;
    if (!hasAmount && !hasMode) return false;

    const amountSource = hasAmount ? body[amountKey] : existing[amountKey];
    const modeSource = hasMode ? body[modeKey] : existing[modeKey];
    const inclusion = resolveInclusion(modeSource, amountSource);
    target[modeKey] = inclusion;

    if (inclusion === INCLUSIVE) {
        target[amountKey] = 0;
        return true;
    }

    if (!hasAmount) {
        const prev = Number(existing[amountKey]);
        target[amountKey] = Number.isFinite(prev) && prev > 0 ? prev : 0;
        return true;
    }
    if (body[amountKey] === "" || body[amountKey] == null) {
        target[amountKey] = 0;
        return true;
    }
    const n = Number(body[amountKey]);
    if (!Number.isFinite(n) || n < 0) {
        const err = new Error(`${amountKey} must be a non-negative number`);
        err.status = 400;
        throw err;
    }
    target[amountKey] = n;
    return true;
};

const applyLeadChargeFields = (target, body = {}, existing = {}) => {
    const toll = applyChargePair(target, body, existing, "tollCharges", "tollInclusion");
    const parking = applyChargePair(
        target,
        body,
        existing,
        "parkingCharges",
        "parkingInclusion"
    );
    return toll || parking;
};

const publicChargeFields = (doc = {}) => {
    const tollInclusion = resolveInclusion(doc.tollInclusion, doc.tollCharges);
    const parkingInclusion = resolveInclusion(doc.parkingInclusion, doc.parkingCharges);
    return {
        tollInclusion,
        parkingInclusion,
        tollCharges: tollInclusion === INCLUSIVE ? 0 : Number(doc.tollCharges) || 0,
        parkingCharges: parkingInclusion === INCLUSIVE ? 0 : Number(doc.parkingCharges) || 0,
    };
};

module.exports = {
    INCLUSIVE,
    EXCLUSIVE,
    normalizeInclusion,
    resolveInclusion,
    billableCharge,
    chargeDocumentLabel,
    invoiceFeeValue,
    parseInvoiceFee,
    applyChargePair,
    applyLeadChargeFields,
    publicChargeFields,
};
