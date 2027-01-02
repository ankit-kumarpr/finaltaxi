const { body } = require("express-validator");

const addressValidation = [
    body("address.city").notEmpty().withMessage("City is required"),
    body("address.state").notEmpty().withMessage("State is required"),
    body("address.pincode").notEmpty().withMessage("Pincode is required"),
    body("address.locality").notEmpty().withMessage("Locality is required"),
    body("address.street").notEmpty().withMessage("Street is required"),
];

const registerValidator = [
    body("name").notEmpty().withMessage("Name is required").isLength({ min: 2 }).withMessage("Name must be at least 2 characters"),
    body("email").isEmail().withMessage("Provide a valid email").normalizeEmail(),
    body("phone").notEmpty().withMessage("Phone is required").isMobilePhone().withMessage("Provide a valid phone number"),
    body("password")
        .isLength({ min: 8 })
        .withMessage("Password must be at least 8 characters")
        .matches(/[A-Za-z]/)
        .withMessage("Password must include a letter")
        .matches(/[0-9]/)
        .withMessage("Password must include a number"),
    ...addressValidation,
];

const loginValidator = [
    body("email").optional({ values: "falsy" }).isString(),
    body("identifier").optional({ values: "falsy" }).isString(),
    body("username").optional({ values: "falsy" }).isString(),
    body("password").notEmpty().withMessage("Password is required"),
    body("email").custom((_, { req }) => {
        const value = String(req.body?.identifier || req.body?.email || req.body?.username || "").trim();
        if (!value) {
            throw new Error("Email or username is required");
        }
        return true;
    }),
];

module.exports = {
    registerValidator,
    loginValidator,
};
