const { getPool } = require("../../db/pg");

const findTargetNumber = async (didNumber, callerNumber) => {
    const db = getPool();
    const { rows } = await db.query(
        `
        (
            SELECT
                driver_number AS target_number,
                'customer' AS caller_role,
                booking_id
            FROM call_mappings
            WHERE did_number = $1
              AND customer_number = $2
        )
        UNION ALL
        (
            SELECT
                customer_number AS target_number,
                'driver' AS caller_role,
                booking_id
            FROM call_mappings
            WHERE did_number = $1
              AND driver_number = $2
        )
        LIMIT 1
        `,
        [didNumber, callerNumber]
    );
    return rows[0] || null;
};

module.exports = { findTargetNumber };
