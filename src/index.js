/**
 * form-guardian — schema-based form validation, framework agnostic
 * Define rules once, validate anywhere (browser or Node)
 */

// Built-in validators
const VALIDATORS = {
  required:   (v)        => v !== undefined && v !== null && String(v).trim() !== '',
  minLength:  (v, n)     => String(v).length >= n,
  maxLength:  (v, n)     => String(v).length <= n,
  min:        (v, n)     => Number(v) >= n,
  max:        (v, n)     => Number(v) <= n,
  pattern:    (v, p)     => new RegExp(p).test(String(v)),
  email:      (v)        => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v)),
  url:        (v)        => { try { new URL(v); return true; } catch { return false; } },
  numeric:    (v)        => !isNaN(Number(v)) && String(v).trim() !== '',
  alpha:      (v)        => /^[a-zA-Z]+$/.test(String(v)),
  alphanumeric:(v)       => /^[a-zA-Z0-9]+$/.test(String(v)),
  integer:    (v)        => Number.isInteger(Number(v)),
  positive:   (v)        => Number(v) > 0,
  in:         (v, arr)   => arr.includes(v),
  notIn:      (v, arr)   => !arr.includes(v),
  equals:     (v, x)     => v === x,
  phone:      (v)        => /^\+?[\d\s\-().]{7,20}$/.test(String(v)),
  date:       (v)        => !isNaN(Date.parse(v)),
  minWords:   (v, n)     => String(v).trim().split(/\s+/).length >= n,
  maxWords:   (v, n)     => String(v).trim().split(/\s+/).length <= n,
};

const DEFAULT_MESSAGES = {
  required:    (f)       => `${f} is required`,
  minLength:   (f, n)    => `${f} must be at least ${n} characters`,
  maxLength:   (f, n)    => `${f} must be no more than ${n} characters`,
  min:         (f, n)    => `${f} must be at least ${n}`,
  max:         (f, n)    => `${f} must be no more than ${n}`,
  pattern:     (f)       => `${f} format is invalid`,
  email:       (f)       => `${f} must be a valid email address`,
  url:         (f)       => `${f} must be a valid URL`,
  numeric:     (f)       => `${f} must be a number`,
  alpha:       (f)       => `${f} must contain only letters`,
  alphanumeric:(f)       => `${f} must contain only letters and numbers`,
  integer:     (f)       => `${f} must be a whole number`,
  positive:    (f)       => `${f} must be a positive number`,
  in:          (f, arr)  => `${f} must be one of: ${arr.join(', ')}`,
  notIn:       (f, arr)  => `${f} must not be one of: ${arr.join(', ')}`,
  equals:      (f, x)    => `${f} must equal ${x}`,
  phone:       (f)       => `${f} must be a valid phone number`,
  date:        (f)       => `${f} must be a valid date`,
  minWords:    (f, n)    => `${f} must contain at least ${n} words`,
  maxWords:    (f, n)    => `${f} must contain no more than ${n} words`,
};

export class FormGuardian {
  constructor(schema = {}) {
    this.schema = schema;
    this._customValidators = {};
  }

  /**
   * Add a custom validator
   * @param {string} name
   * @param {Function} fn — (value, param) => boolean
   * @param {Function|string} message — (field, param) => string
   */
  addValidator(name, fn, message) {
    VALIDATORS[name] = fn;
    if (message) DEFAULT_MESSAGES[name] = typeof message === 'string' ? () => message : message;
    return this;
  }

  /**
   * Validate a data object against the schema
   * @param {Object} data
   * @returns {{ valid, errors, fields }}
   */
  validate(data = {}) {
    const errors  = {};
    const fields  = {};

    for (const [field, rules] of Object.entries(this.schema)) {
      const value    = data[field];
      const fieldErrors = [];
      const label    = rules.label || field;

      for (const [rule, param] of Object.entries(rules)) {
        if (rule === 'label') continue;

        // Skip non-required rules if value is empty
        if (rule !== 'required' && !VALIDATORS.required(value)) continue;

        const validator = VALIDATORS[rule];
        if (!validator) {
          console.warn(`FormGuardian: unknown rule "${rule}" on field "${field}"`);
          continue;
        }

        const passes = param === true
          ? validator(value)
          : validator(value, param);

        if (!passes) {
          const msgFn = DEFAULT_MESSAGES[rule];
          const msg   = typeof param === 'boolean'
            ? msgFn(label)
            : msgFn(label, param);
          fieldErrors.push(msg);
        }
      }

      fields[field] = {
        value,
        valid:  fieldErrors.length === 0,
        errors: fieldErrors,
      };

      if (fieldErrors.length > 0) errors[field] = fieldErrors;
    }

    return {
      valid:  Object.keys(errors).length === 0,
      errors,
      fields,
      errorList: Object.entries(errors).flatMap(([, msgs]) => msgs),
    };
  }

  /**
   * Validate a single field
   */
  validateField(field, value) {
    return this.validate({ [field]: value }).fields[field];
  }

  /**
   * Check if a single value passes a rule
   */
  check(rule, value, param) {
    const validator = VALIDATORS[rule];
    if (!validator) throw new Error(`FormGuardian: unknown rule "${rule}"`);
    return param !== undefined ? validator(value, param) : validator(value);
  }
}

/**
 * Shorthand — create and validate in one call
 */
export function validate(schema, data) {
  return new FormGuardian(schema).validate(data);
}

// Export built-in validators for direct use
export { VALIDATORS as validators };
