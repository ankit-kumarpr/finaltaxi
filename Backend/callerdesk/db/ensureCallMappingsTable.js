const { getPool } = require("../../db/pg");

const ensureCallMappingsTable = async () => {
    const db = getPool();
    await db.query(`
        CREATE TABLE IF NOT EXISTS call_mappings (
            id BIGSERIAL PRIMARY KEY,
            booking_id BIGINT NOT NULL,
            did_number VARCHAR(20) NOT NULL,
            customer_number VARCHAR(15) NOT NULL,
            driver_number VARCHAR(15) NOT NULL,
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            CONSTRAINT uq_call_mappings_booking UNIQUE (booking_id)
        )
    `);
    await db.query(`
        CREATE INDEX IF NOT EXISTS idx_call_mappings_did_customer
        ON call_mappings (did_number, customer_number)
    `);
    await db.query(`
        CREATE INDEX IF NOT EXISTS idx_call_mappings_did_driver
        ON call_mappings (did_number, driver_number)
    `);
};

module.exports = { ensureCallMappingsTable };
