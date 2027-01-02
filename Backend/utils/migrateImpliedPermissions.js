const Designation = require("../models/Designation");
const User = require("../models/User");

/**
 * Keep existing staff working after new granular keys are added.
 * If a designation/grant already had the old broader key, add the new matching keys.
 */
const IMPLIED = [
    {
        ifHas: "leads.view",
        add: ["leads.inquiry", "leads.unassigned", "leads.assigned", "leads.completed"],
    },
    { ifHas: "leads.bookings_confirm", add: ["leads.assign"] },
    {
        ifHas: "leads.quotations",
        add: ["leads.quotations_accept", "leads.quotations_send", "leads.quotations_delete"],
    },
    { ifHas: "accounts.view", add: ["accounts.lock"] },
];

const expandKeys = (list) => {
    const set = new Set((list || []).map((k) => String(k || "").trim().toLowerCase()).filter(Boolean));
    let changed = false;
    for (const rule of IMPLIED) {
        if (!set.has(rule.ifHas)) continue;
        for (const key of rule.add) {
            if (!set.has(key)) {
                set.add(key);
                changed = true;
            }
        }
    }
    return { keys: [...set], changed };
};

const migrateImpliedPermissions = async () => {
    // Run once. Later startups must not re-expand a newly granted leads.view.
    const already =
        (await Designation.findOne({ permissions: "leads.inquiry" })) ||
        (await User.findOne({ "permissionOverrides.grant": "leads.inquiry" }));
    if (already) return 0;

    let updated = 0;
    // Load full documents before save. This ODM replaces the stored JSON on save,
    // so a partial .select() would wipe name/department and other fields.
    const designations = await Designation.find({});
    for (const row of designations) {
        const next = expandKeys(row.permissions);
        if (!next.changed) continue;
        row.permissions = next.keys;
        await row.save();
        updated += 1;
    }

    const users = await User.find({
        "permissionOverrides.grant.0": { $exists: true },
    });
    for (const user of users) {
        const next = expandKeys(user.permissionOverrides?.grant);
        if (!next.changed) continue;
        user.permissionOverrides = {
            grant: next.keys,
            deny: user.permissionOverrides?.deny || [],
        };
        await user.save();
        updated += 1;
    }
    return updated;
};

module.exports = { migrateImpliedPermissions, expandKeys };
