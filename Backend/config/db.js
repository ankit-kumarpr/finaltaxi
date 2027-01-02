const { connectDB: connectPg } = require("../db/pg");

const connectDB = async () => {
    try {
        await connectPg();
        console.log("✅ PostgreSQL database NewTrueway connected successfully.");
        try {
            const { ensureCallMappingsTable } = require("../callerdesk/db/ensureCallMappingsTable");
            await ensureCallMappingsTable();
            console.log("✅ CallerDesk call_mappings table ready.");
        } catch (callMapErr) {
            console.error("❌ CallerDesk call_mappings table setup failed:", callMapErr.message);
        }
        try {
            const { seedFromDefaults } = require("../controllers/permission.controller");
            const upserted = await seedFromDefaults(null);
            if (upserted) {
                console.log(`✅ Permission catalog synced (${upserted} upserted/updated).`);
            }
            const { migrateImpliedPermissions } = require("../utils/migrateImpliedPermissions");
            const migrated = await migrateImpliedPermissions();
            if (migrated) {
                console.log(`✅ Implied permissions migrated (${migrated} records).`);
            }
            const { seedFeedbackTypes } = require("../utils/seedFeedbackTypes");
            const seededTypes = await seedFeedbackTypes();
            if (seededTypes) {
                console.log(`✅ Default feedback types created (${seededTypes}).`);
            }
        } catch (seedErr) {
            console.warn("Permission catalog sync skipped:", seedErr.message);
        }
    } catch (error) {
        console.error("❌ PostgreSQL connection error:", error.message);
        process.exit(1);
    }
};

module.exports = { connectDB };
