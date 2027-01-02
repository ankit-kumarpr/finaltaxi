const CarCategory = require("../models/CarCategory");

const OBJECT_ID_RE = /^[a-fA-F0-9]{24}$/;

const looksLikeId = (value) => OBJECT_ID_RE.test(String(value || "").trim());

const resolveVehicleTypeName = async (value, fallback = "") => {
    const raw = String(value || "").trim();
    if (!raw) return String(fallback || "").trim();
    if (!looksLikeId(raw)) return raw;
    const cat = await CarCategory.findById(raw).select("name").lean();
    return String(cat?.name || fallback || raw).trim();
};

module.exports = {
    looksLikeId,
    resolveVehicleTypeName,
};
