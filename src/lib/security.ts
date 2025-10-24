import React from "react";
import { z } from "zod";

// Security types
export interface RateLimitConfig {
  windowMs: number;
  maxRequests: number;
  message?: string;
  skipSuccessfulRequests?: boolean;
  skipFailedRequests?: boolean;
}

export interface CSRFConfig {
  secret: string;
  cookieName: string;
  headerName: string;
  expiresIn: number;
}

export interface SecurityConfig {
  rateLimit: RateLimitConfig;
  csrf: CSRFConfig;
  sanitizeInput: boolean;
  validateHeaders: boolean;
  checkReferrer: boolean;
  maxRequestSize: number;
  allowedOrigins: string[];
  blockedIPs: string[];
}

// Input sanitization
export class InputSanitizer {
  // Sanitize HTML input
  static sanitizeHTML(input: string): string {
    if (typeof input !== "string") return "";

    return input
      .replace(/&/g, "&")
      .replace(/</g, "<")
      .replace(/>/g, ">")
      .replace(/"/g, '"')
      .replace(/'/g, "&#x27;")
      .replace(/\//g, "&#x2F;");
  }

  // Sanitize SQL input (basic)
  static sanitizeSQL(input: string): string {
    if (typeof input !== "string") return "";

    return input
      .replace(/['"\\]/g, "")
      .replace(/--/g, "")
      .replace(/\/\*/g, "")
      .replace(/\*\//g, "")
      .replace(/;/g, "");
  }

  // Sanitize email
  static sanitizeEmail(input: string): string {
    if (typeof input !== "string") return "";

    return input
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9@._-]/g, "");
  }

  // Sanitize phone number
  static sanitizePhone(input: string): string {
    if (typeof input !== "string") return "";

    return input.replace(/[^\d+()-\s]/g, "").trim();
  }

  // Sanitize URL
  static sanitizeURL(input: string): string {
    if (typeof input !== "string") return "";

    try {
      const url = new URL(input);
      return url.toString();
    } catch {
      return "";
    }
  }

  // Sanitize filename
  static sanitizeFilename(input: string): string {
    if (typeof input !== "string") return "";

    return input
      .replace(/[^a-zA-Z0-9._-]/g, "_")
      .replace(/_{2,}/g, "_")
      .toLowerCase();
  }

  // Remove potentially dangerous characters
  static removeDangerousChars(input: string): string {
    if (typeof input !== "string") return "";

    return input.replace(/[<>"'&]/g, "");
  }

  // Validate input against schema
  static validateInput<T>(input: unknown, schema: z.ZodSchema<T>): T {
    return schema.parse(input);
  }
}

// Rate limiting service
export class RateLimitService {
  private requests: Map<string, number[]> = new Map();
  private config: RateLimitConfig;

  constructor(config: RateLimitConfig) {
    this.config = config;
    this.cleanup();
  }

  // Check if request is allowed
  isAllowed(identifier: string): boolean {
    const now = Date.now();
    const windowStart = now - this.config.windowMs;

    // Get existing requests for this identifier
    let requests = this.requests.get(identifier) || [];

    // Remove old requests outside the window
    requests = requests.filter((timestamp) => timestamp > windowStart);

    // Check if under limit
    if (requests.length >= this.config.maxRequests) {
      return false;
    }

    // Add current request
    requests.push(now);
    this.requests.set(identifier, requests);

    return true;
  }

  // Get remaining requests
  getRemainingRequests(identifier: string): number {
    const now = Date.now();
    const windowStart = now - this.config.windowMs;

    const requests = this.requests.get(identifier) || [];
    const validRequests = requests.filter(
      (timestamp) => timestamp > windowStart
    );

    return Math.max(0, this.config.maxRequests - validRequests.length);
  }

  // Get reset time
  getResetTime(identifier: string): number {
    const requests = this.requests.get(identifier) || [];
    if (requests.length === 0) return 0;

    const oldestRequest = Math.min(...requests);
    return oldestRequest + this.config.windowMs;
  }

  // Cleanup old entries
  private cleanup(): void {
    setInterval(() => {
      const now = Date.now();
      const windowStart = now - this.config.windowMs;

      for (const [identifier, requests] of this.requests.entries()) {
        const validRequests = requests.filter(
          (timestamp) => timestamp > windowStart
        );
        if (validRequests.length === 0) {
          this.requests.delete(identifier);
        } else {
          this.requests.set(identifier, validRequests);
        }
      }
    }, this.config.windowMs);
  }
}

// CSRF protection service
export class CSRFService {
  private config: CSRFConfig;
  private tokens: Map<string, { token: string; expires: number }> = new Map();

  constructor(config: CSRFConfig) {
    this.config = config;
    this.cleanup();
  }

  // Generate CSRF token
  generateToken(sessionId: string): string {
    const token = this.generateRandomToken();
    const expires = Date.now() + this.config.expiresIn;

    this.tokens.set(sessionId, { token, expires });

    return token;
  }

  // Validate CSRF token
  validateToken(sessionId: string, token: string): boolean {
    const storedToken = this.tokens.get(sessionId);

    if (!storedToken) return false;
    if (storedToken.token !== token) return false;
    if (Date.now() > storedToken.expires) {
      this.tokens.delete(sessionId);
      return false;
    }

    return true;
  }

  // Generate random token
  private generateRandomToken(): string {
    const array = new Uint8Array(32);
    crypto.getRandomValues(array);
    return Array.from(array, (byte) => byte.toString(16).padStart(2, "0")).join(
      ""
    );
  }

  // Cleanup expired tokens
  private cleanup(): void {
    setInterval(() => {
      const now = Date.now();

      for (const [sessionId, tokenData] of this.tokens.entries()) {
        if (now > tokenData.expires) {
          this.tokens.delete(sessionId);
        }
      }
    }, this.config.expiresIn);
  }
}

// Security validation service
export class SecurityValidator {
  // Validate headers
  static validateHeaders(headers: Headers): {
    isValid: boolean;
    errors: string[];
  } {
    const errors: string[] = [];

    // Check Content-Type for POST/PUT requests
    const method = headers.get("x-method") || "GET";
    if (["POST", "PUT", "PATCH"].includes(method.toUpperCase())) {
      const contentType = headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        errors.push("Invalid Content-Type header");
      }
    }

    // Check for required security headers
    const requiredHeaders = ["x-requested-with"];
    for (const header of requiredHeaders) {
      if (!headers.get(header)) {
        errors.push(`Missing required header: ${header}`);
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  // Validate origin
  static validateOrigin(origin: string, allowedOrigins: string[]): boolean {
    if (!origin) return false;

    return allowedOrigins.some((allowed) => {
      if (allowed === "*") return true;
      if (allowed === origin) return true;

      // Support wildcard subdomains
      if (allowed.startsWith("*.")) {
        const domain = allowed.substring(2);
        return origin.endsWith(domain) || origin === domain;
      }

      return false;
    });
  }

  // Validate referrer
  static validateReferrer(referrer: string, allowedOrigins: string[]): boolean {
    if (!referrer) return true; // Referrer is optional

    try {
      const referrerURL = new URL(referrer);
      const origin = `${referrerURL.protocol}//${referrerURL.host}`;
      return this.validateOrigin(origin, allowedOrigins);
    } catch {
      return false;
    }
  }

  // Check IP against blocked list
  static isIPBlocked(ip: string, blockedIPs: string[]): boolean {
    return blockedIPs.some((blocked) => {
      if (blocked === ip) return true;

      // Support CIDR notation (basic implementation)
      if (blocked.includes("/")) {
        const [network, prefix] = blocked.split("/");
        return this.isIPInCIDR(ip, network, parseInt(prefix));
      }

      return false;
    });
  }

  // Check if IP is in CIDR range
  private static isIPInCIDR(
    ip: string,
    network: string,
    prefix: number
  ): boolean {
    // This is a simplified implementation
    // In production, use a proper CIDR library
    return ip.startsWith(
      network
        .split(".")
        .slice(0, Math.floor(prefix / 8))
        .join(".")
    );
  }

  // Validate request size
  static validateRequestSize(size: number, maxSize: number): boolean {
    return size <= maxSize;
  }
}

// Security middleware
export class SecurityMiddleware {
  private config: SecurityConfig;
  private rateLimitService: RateLimitService;
  private csrfService: CSRFService;

  constructor(config: SecurityConfig) {
    this.config = config;
    this.rateLimitService = new RateLimitService(config.rateLimit);
    this.csrfService = new CSRFService(config.csrf);
  }

  // Process request
  async processRequest(request: {
    ip: string;
    method: string;
    headers: Headers;
    origin?: string;
    referrer?: string;
    size?: number;
    sessionId?: string;
    csrfToken?: string;
  }): Promise<{
    allowed: boolean;
    errors: string[];
    headers?: Record<string, string>;
  }> {
    const errors: string[] = [];
    const headers: Record<string, string> = {};

    // Check IP blocking
    if (SecurityValidator.isIPBlocked(request.ip, this.config.blockedIPs)) {
      errors.push("IP address is blocked");
      return { allowed: false, errors };
    }

    // Rate limiting
    if (!this.rateLimitService.isAllowed(request.ip)) {
      errors.push(this.config.rateLimit.message || "Rate limit exceeded");
      headers["X-RateLimit-Limit"] =
        this.config.rateLimit.maxRequests.toString();
      headers["X-RateLimit-Remaining"] = "0";
      headers["X-RateLimit-Reset"] = this.rateLimitService
        .getResetTime(request.ip)
        .toString();
      return { allowed: false, errors, headers };
    }

    // Add rate limit headers
    headers["X-RateLimit-Limit"] = this.config.rateLimit.maxRequests.toString();
    headers["X-RateLimit-Remaining"] = this.rateLimitService
      .getRemainingRequests(request.ip)
      .toString();
    headers["X-RateLimit-Reset"] = this.rateLimitService
      .getResetTime(request.ip)
      .toString();

    // Validate origin
    if (this.config.checkReferrer && request.origin) {
      if (
        !SecurityValidator.validateOrigin(
          request.origin,
          this.config.allowedOrigins
        )
      ) {
        errors.push("Origin not allowed");
      }
    }

    // Validate referrer
    if (this.config.checkReferrer && request.referrer) {
      if (
        !SecurityValidator.validateReferrer(
          request.referrer,
          this.config.allowedOrigins
        )
      ) {
        errors.push("Referrer not allowed");
      }
    }

    // Validate headers
    if (this.config.validateHeaders) {
      const headerValidation = SecurityValidator.validateHeaders(
        request.headers
      );
      if (!headerValidation.isValid) {
        errors.push(...headerValidation.errors);
      }
    }

    // Validate request size
    if (
      request.size &&
      !SecurityValidator.validateRequestSize(
        request.size,
        this.config.maxRequestSize
      )
    ) {
      errors.push("Request size too large");
    }

    // CSRF validation for state-changing requests
    if (
      ["POST", "PUT", "DELETE", "PATCH"].includes(request.method.toUpperCase())
    ) {
      if (request.sessionId && request.csrfToken) {
        if (
          !this.csrfService.validateToken(request.sessionId, request.csrfToken)
        ) {
          errors.push("Invalid CSRF token");
        }
      }
    }

    return {
      allowed: errors.length === 0,
      errors,
      headers,
    };
  }

  // Generate CSRF token
  generateCSRFToken(sessionId: string): string {
    return this.csrfService.generateToken(sessionId);
  }
}

// React hook for security
export function useSecurity() {
  const [securityConfig] = React.useState<SecurityConfig>(() => ({
    rateLimit: {
      windowMs: 15 * 60 * 1000, // 15 minutes
      maxRequests: 100,
      message: "Too many requests, please try again later.",
    },
    csrf: {
      secret: process.env.NEXT_PUBLIC_CSRF_SECRET || "default-secret",
      cookieName: "csrf-token",
      headerName: "x-csrf-token",
      expiresIn: 60 * 60 * 1000, // 1 hour
    },
    sanitizeInput: true,
    validateHeaders: true,
    checkReferrer: true,
    maxRequestSize: 10 * 1024 * 1024, // 10MB
    allowedOrigins: [
      process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
    ],
    blockedIPs: [],
  }));

  const [middleware] = React.useState(
    () => new SecurityMiddleware(securityConfig)
  );

  // Sanitize input
  const sanitizeInput = React.useCallback(
    (
      input: string,
      type: "html" | "sql" | "email" | "phone" | "url" | "filename" = "html"
    ): string => {
      switch (type) {
        case "html":
          return InputSanitizer.sanitizeHTML(input);
        case "sql":
          return InputSanitizer.sanitizeSQL(input);
        case "email":
          return InputSanitizer.sanitizeEmail(input);
        case "phone":
          return InputSanitizer.sanitizePhone(input);
        case "url":
          return InputSanitizer.sanitizeURL(input);
        case "filename":
          return InputSanitizer.sanitizeFilename(input);
        default:
          return InputSanitizer.removeDangerousChars(input);
      }
    },
    []
  );

  // Validate input with schema
  const validateInput = React.useCallback(
    <T>(input: unknown, schema: z.ZodSchema<T>): T => {
      return InputSanitizer.validateInput(input, schema);
    },
    []
  );

  // Generate CSRF token
  const generateCSRFToken = React.useCallback(
    (sessionId: string): string => {
      return middleware.generateCSRFToken(sessionId);
    },
    [middleware]
  );

  // Check rate limit
  const checkRateLimit = React.useCallback(
    (
      identifier: string
    ): {
      allowed: boolean;
      remaining: number;
      resetTime: number;
    } => {
      const allowed = middleware["rateLimitService"].isAllowed(identifier);
      const remaining =
        middleware["rateLimitService"].getRemainingRequests(identifier);
      const resetTime = middleware["rateLimitService"].getResetTime(identifier);

      return { allowed, remaining, resetTime };
    },
    [middleware]
  );

  return {
    sanitizeInput,
    validateInput,
    generateCSRFToken,
    checkRateLimit,
    config: securityConfig,
  };
}

// Security utilities
export const securityUtils = {
  // Generate secure random string
  generateSecureRandom(length: number = 32): string {
    const array = new Uint8Array(length);
    crypto.getRandomValues(array);
    return Array.from(array, (byte) => byte.toString(16).padStart(2, "0")).join(
      ""
    );
  },

  // Hash password (in production, use bcrypt)
  async hashPassword(password: string): Promise<string> {
    const encoder = new TextEncoder();
    const data = encoder.encode(password);
    const hash = await crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(hash), (byte) =>
      byte.toString(16).padStart(2, "0")
    ).join("");
  },

  // Verify password
  async verifyPassword(password: string, hash: string): Promise<boolean> {
    const passwordHash = await this.hashPassword(password);
    return passwordHash === hash;
  },

  // Generate secure token
  generateToken(payload: Record<string, unknown>, secret: string): string {
    const header = btoa(JSON.stringify({ alg: "HS256", typ: "JWT" }));
    const payloadStr = btoa(JSON.stringify({ ...payload, iat: Date.now() }));
    const signature = btoa(`${header}.${payloadStr}.${secret}`);

    return `${header}.${payloadStr}.${signature}`;
  },

  // Verify token
  verifyToken(token: string, secret: string): Record<string, unknown> | null {
    try {
      const [header, payload, signature] = token.split(".");
      const expectedSignature = btoa(`${header}.${payload}.${secret}`);

      if (signature !== expectedSignature) {
        return null;
      }

      return JSON.parse(atob(payload));
    } catch {
      return null;
    }
  },

  // Check for XSS patterns
  containsXSS(input: string): boolean {
    const xssPatterns = [
      /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi,
      /javascript:/gi,
      /on\w+\s*=/gi,
      /<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi,
      /<object\b[^<]*(?:(?!<\/object>)<[^<]*)*<\/object>/gi,
      /<embed\b[^<]*(?:(?!<\/embed>)<[^<]*)*<\/embed>/gi,
    ];

    return xssPatterns.some((pattern) => pattern.test(input));
  },

  // Check for SQL injection patterns
  containsSQLInjection(input: string): boolean {
    const sqlPatterns = [
      /(\')|(;)|(\-\-)|(\s+(or|and)\s+.*(=|like))/gi,
      /(union\s+select)/gi,
      /(insert\s+into)/gi,
      /(delete\s+from)/gi,
      /(update\s+.+\s+set)/gi,
      /(drop\s+(table|database))/gi,
    ];

    return sqlPatterns.some((pattern) => pattern.test(input));
  },
};

// Create security service instance
export function createSecurityService(
  config?: Partial<SecurityConfig>
): SecurityMiddleware {
  const defaultConfig: SecurityConfig = {
    rateLimit: {
      windowMs: 15 * 60 * 1000,
      maxRequests: 100,
    },
    csrf: {
      secret: process.env.NEXT_PUBLIC_CSRF_SECRET || "default-secret",
      cookieName: "csrf-token",
      headerName: "x-csrf-token",
      expiresIn: 60 * 60 * 1000,
    },
    sanitizeInput: true,
    validateHeaders: true,
    checkReferrer: true,
    maxRequestSize: 10 * 1024 * 1024,
    allowedOrigins: [
      process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
    ],
    blockedIPs: [],
    ...config,
  };

  return new SecurityMiddleware(defaultConfig);
}
