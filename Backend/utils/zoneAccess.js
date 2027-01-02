const Zone = require("../models/Zone");
const Lead = require("../models/Lead");

/**
 * Zone IDs assigned to an employee.
 */
const getZoneIdsForEmployee = async (userId) => {
    if (!userId) return [];
    const zones = await Zone.find({
        status: "ACTIVE",
        assignedEmployees: userId,
    })
        .select("_id")
        .lean();
    return zones.map((z) => z._id);
};

/**
 * Whether user can see all leads (super admin).
 */
const canViewAllLeads = (user) => Boolean(user?.isSuperAdmin);

/** null = all leads; otherwise the lead IDs this employee may see. */
const getVisibleLeadIds = async (user) => {
    if (canViewAllLeads(user)) return null;
    const zoneIds = await getZoneIdsForEmployee(user?._id || user?.id);
    if (!zoneIds.length) return [];
    const leads = await Lead.find({ zone: { $in: zoneIds } }).select("_id").lean();
    return leads.map((row) => row._id);
};

const getVisibleLeadIdSet = async (user) => {
    const ids = await getVisibleLeadIds(user);
    if (ids == null) return null;
    return new Set(ids.map((id) => String(id)));
};

/** Restrict a Mongo filter so non–super-admin staff only see their zones. */
const applyLeadIdZoneFilter = async (req, filter, field = "lead") => {
    const ids = await getVisibleLeadIds(req.user);
    if (ids == null) return filter;
    const allowed = new Set(ids.map((id) => String(id)));
    const existing = filter[field];
    if (existing && Array.isArray(existing.$in)) {
        filter[field] = {
            $in: existing.$in.filter((id) => allowed.has(String(id))),
        };
        return filter;
    }
    if (existing && !existing.$in) {
        if (!allowed.has(String(existing._id || existing))) {
            filter[field] = { $in: [] };
        }
        return filter;
    }
    filter[field] = { $in: ids };
    return filter;
};

module.exports = {
    getZoneIdsForEmployee,
    canViewAllLeads,
    getVisibleLeadIds,
    getVisibleLeadIdSet,
    applyLeadIdZoneFilter,
};
