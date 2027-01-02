const USERNAME_RE = /^[a-z0-9][a-z0-9._]{2,31}$/;

const normalizeUsername = (value) => String(value || "").trim().toLowerCase();

const validateUsername = (value) => {
    const username = normalizeUsername(value);
    if (!username) {
        return { ok: false, username: "", message: "Username is required" };
    }
    if (username.includes("@")) {
        return { ok: false, username, message: "Username cannot be an email address" };
    }
    if (!USERNAME_RE.test(username)) {
        return {
            ok: false,
            username,
            message: "Username must be 3–32 characters: letters, numbers, dot or underscore",
        };
    }
    return { ok: true, username, message: "" };
};

module.exports = { USERNAME_RE, normalizeUsername, validateUsername };
