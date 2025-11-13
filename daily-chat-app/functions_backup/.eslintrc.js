module.exports = {
  env: {
    node: true,
    es2021: true,
  },
  extends: ["eslint:recommended"],
  parserOptions: {
    ecmaVersion: 12,
  },
  rules: {
    "require-jsdoc": "off",             // Disable JSDoc requirement
    "no-unused-vars": "warn",           // Warn for unused variables
    "quotes": ["error", "double"],      // Enforce double quotes
    "semi": ["error", "always"],        // Require semicolons
    "indent": ["error", 2],             // Enforce 2-space indentation
    "comma-dangle": ["error", "always-multiline"], // Require trailing commas where valid
    "object-curly-spacing": ["error", "always"],   // Require spaces inside braces
  },
};
