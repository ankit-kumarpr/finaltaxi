const { findTargetNumber } = require("../models/callMapping.model");

const normalizeDigits = (raw = "") => String(raw).replace(/\D/g, "").slice(-10);

const connectCall = async (req, res) => {
    try {
        const rawCaller = req.body?.caller_number ?? req.body?.customer_number ?? "";
        const rawDid = req.body?.did_number ?? req.body?.virtual_number ?? "";

        const callerNumber = normalizeDigits(rawCaller);
        const didNumber = String(rawDid).trim();

        if (!callerNumber || !didNumber) {
            return res.status(400).json({
                status: false,
                message: "caller_number and did_number are required",
                data: { connect_numbers: "" },
            });
        }

        const mapping = await findTargetNumber(didNumber, callerNumber);

        if (!mapping) {
            return res.status(200).json({
                status: false,
                message: "No active mapping found",
                data: { connect_numbers: "" },
            });
        }

        return res.status(200).json({
            status: true,
            message: "Call connected successfully",
            data: {
                connect_numbers: String(mapping.target_number),
            },
        });
    } catch (err) {
        console.error("CallerDesk connect-call error:", err);
        return res.status(500).json({
            status: false,
            message: "Internal server error",
            data: { connect_numbers: "" },
        });
    }
};

module.exports = { connectCall };
