const l = {
  required: (t) => t != null && String(t).trim() !== "",
  minLength: (t, e) => String(t).length >= e,
  maxLength: (t, e) => String(t).length <= e,
  min: (t, e) => Number(t) >= e,
  max: (t, e) => Number(t) <= e,
  pattern: (t, e) => new RegExp(e).test(String(t)),
  email: (t) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(t)),
  url: (t) => {
    try {
      return new URL(t), !0;
    } catch {
      return !1;
    }
  },
  numeric: (t) => !isNaN(Number(t)) && String(t).trim() !== "",
  alpha: (t) => /^[a-zA-Z]+$/.test(String(t)),
  alphanumeric: (t) => /^[a-zA-Z0-9]+$/.test(String(t)),
  integer: (t) => Number.isInteger(Number(t)),
  positive: (t) => Number(t) > 0,
  in: (t, e) => e.includes(t),
  notIn: (t, e) => !e.includes(t),
  equals: (t, e) => t === e,
  phone: (t) => /^\+?[\d\s\-().]{7,20}$/.test(String(t)),
  date: (t) => !isNaN(Date.parse(t)),
  minWords: (t, e) => String(t).trim().split(/\s+/).length >= e,
  maxWords: (t, e) => String(t).trim().split(/\s+/).length <= e
}, h = {
  required: (t) => `${t} is required`,
  minLength: (t, e) => `${t} must be at least ${e} characters`,
  maxLength: (t, e) => `${t} must be no more than ${e} characters`,
  min: (t, e) => `${t} must be at least ${e}`,
  max: (t, e) => `${t} must be no more than ${e}`,
  pattern: (t) => `${t} format is invalid`,
  email: (t) => `${t} must be a valid email address`,
  url: (t) => `${t} must be a valid URL`,
  numeric: (t) => `${t} must be a number`,
  alpha: (t) => `${t} must contain only letters`,
  alphanumeric: (t) => `${t} must contain only letters and numbers`,
  integer: (t) => `${t} must be a whole number`,
  positive: (t) => `${t} must be a positive number`,
  in: (t, e) => `${t} must be one of: ${e.join(", ")}`,
  notIn: (t, e) => `${t} must not be one of: ${e.join(", ")}`,
  equals: (t, e) => `${t} must equal ${e}`,
  phone: (t) => `${t} must be a valid phone number`,
  date: (t) => `${t} must be a valid date`,
  minWords: (t, e) => `${t} must contain at least ${e} words`,
  maxWords: (t, e) => `${t} must contain no more than ${e} words`
};
class g {
  constructor(e = {}) {
    this.schema = e, this._customValidators = {};
  }
  /**
   * Add a custom validator
   * @param {string} name
   * @param {Function} fn — (value, param) => boolean
   * @param {Function|string} message — (field, param) => string
   */
  addValidator(e, n, i) {
    return l[e] = n, i && (h[e] = typeof i == "string" ? () => i : i), this;
  }
  /**
   * Validate a data object against the schema
   * @param {Object} data
   * @returns {{ valid, errors, fields }}
   */
  validate(e = {}) {
    const n = {}, i = {};
    for (const [r, d] of Object.entries(this.schema)) {
      const o = e[r], s = [], c = d.label || r;
      for (const [a, u] of Object.entries(d)) {
        if (a === "label" || a !== "required" && !l.required(o)) continue;
        const m = l[a];
        if (!m) {
          console.warn(`FormGuardian: unknown rule "${a}" on field "${r}"`);
          continue;
        }
        if (!(u === !0 ? m(o) : m(o, u))) {
          const $ = h[a], b = typeof u == "boolean" ? $(c) : $(c, u);
          s.push(b);
        }
      }
      i[r] = {
        value: o,
        valid: s.length === 0,
        errors: s
      }, s.length > 0 && (n[r] = s);
    }
    return {
      valid: Object.keys(n).length === 0,
      errors: n,
      fields: i,
      errorList: Object.entries(n).flatMap(([, r]) => r)
    };
  }
  /**
   * Validate a single field
   */
  validateField(e, n) {
    return this.validate({ [e]: n }).fields[e];
  }
  /**
   * Check if a single value passes a rule
   */
  check(e, n, i) {
    const r = l[e];
    if (!r) throw new Error(`FormGuardian: unknown rule "${e}"`);
    return i !== void 0 ? r(n, i) : r(n);
  }
}
function p(t, e) {
  return new g(t).validate(e);
}
export {
  g as FormGuardian,
  p as validate,
  l as validators
};
