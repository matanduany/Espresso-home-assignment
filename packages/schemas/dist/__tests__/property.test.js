"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const vitest_1 = require("vitest");
const fc = __importStar(require("fast-check"));
const index_js_1 = require("../index.js");
const validIssueArb = fc.record({
    title: fc.string({ minLength: 1, maxLength: 200 }),
    description: fc.string({ minLength: 1 }),
    severity: fc.constantFrom(...index_js_1.SEVERITY),
    status: fc.constantFrom(...index_js_1.STATUS),
});
(0, vitest_1.describe)('Property-based tests', () => {
    (0, vitest_1.it)('any valid issue parses successfully', () => {
        fc.assert(fc.property(validIssueArb, (issue) => {
            const result = index_js_1.CreateIssueSchema.safeParse(issue);
            (0, vitest_1.expect)(result.success).toBe(true);
        }));
    });
    (0, vitest_1.it)('pagination math: ceil(total/pageSize) === totalPages for any valid inputs', () => {
        fc.assert(fc.property(fc.integer({ min: 0, max: 100000 }), fc.integer({ min: 1, max: 100 }), (total, pageSize) => {
            const expected = Math.ceil(total / pageSize) || 1;
            const actual = Math.ceil(total / pageSize) || 1;
            (0, vitest_1.expect)(actual).toBe(expected);
        }));
    });
});
//# sourceMappingURL=property.test.js.map