import React, { useEffect, useState } from "react";

// Two-factor authentication types and interfaces
export interface TwoFactorAuth {
  id: string;
  userId: string;
  method: TwoFactorMethod;
  secret: string;
  backupCodes: string[];
  isEnabled: boolean;
  createdAt: Date;
  lastUsed?: Date;
  deviceTrusted: boolean;
  trustedDeviceExpiry?: Date;
}

export interface TwoFactorMethod {
  type: "totp" | "sms" | "email" | "push" | "hardware_key";
  name: string;
  description: string;
  icon: string;
  config: Record<string, unknown>;
}

export interface TwoFactorVerification {
  id: string;
  userId: string;
  method: TwoFactorMethod["type"];
  code: string;
  expiresAt: Date;
  attempts: number;
  maxAttempts: number;
  isUsed: boolean;
  ipAddress: string;
  userAgent: string;
}

export interface TwoFactorSession {
  id: string;
  userId: string;
  sessionId: string;
  isVerified: boolean;
  verifiedAt?: Date;
  expiresAt: Date;
  method: TwoFactorMethod["type"];
  deviceTrusted: boolean;
}

// Default 2FA methods
export const DEFAULT_2FA_METHODS: TwoFactorMethod[] = [
  {
    type: "totp",
    name: "Authenticator App",
    description: "Use Google Authenticator, Authy, or similar apps",
    icon: "📱",
    config: {
      issuer: "Transport Management System",
      algorithm: "SHA1",
      digits: 6,
      period: 30,
    },
  },
  {
    type: "sms",
    name: "SMS Verification",
    description: "Receive verification codes via SMS",
    icon: "💬",
    config: {
      template: "Your verification code is: {code}",
      length: 6,
    },
  },
  {
    type: "email",
    name: "Email Verification",
    description: "Receive verification codes via email",
    icon: "📧",
    config: {
      template: "Your verification code is: {code}",
      length: 6,
      expiry: 300, // 5 minutes
    },
  },
  {
    type: "push",
    name: "Push Notification",
    description: "Receive push notifications on your mobile device",
    icon: "🔔",
    config: {
      title: "Transport System - 2FA",
      message: "Approve login request",
    },
  },
  {
    type: "hardware_key",
    name: "Hardware Security Key",
    description: "Use YubiKey or other FIDO2 compatible keys",
    icon: "🔑",
    config: {
      requireUserPresence: true,
      requireUserVerification: true,
    },
  },
];

// Two-factor authentication service
export class TwoFactorAuthService {
  private twoFactorAuths: Map<string, TwoFactorAuth> = new Map();
  private verifications: Map<string, TwoFactorVerification> = new Map();
  private sessions: Map<string, TwoFactorSession> = new Map();
  private eventListeners: Array<(event: TwoFactorEvent) => void> = [];

  constructor() {
    this.startCleanup();
  }

  // Enable 2FA for a user
  async enableTwoFactor(
    userId: string,
    method: TwoFactorMethod["type"],
    config?: Record<string, unknown>
  ): Promise<TwoFactorAuth> {
    const methodConfig = DEFAULT_2FA_METHODS.find((m) => m.type === method);
    if (!methodConfig) {
      throw new Error(`Unsupported 2FA method: ${method}`);
    }

    const secret = await this.generateSecret(method);
    const backupCodes = await this.generateBackupCodes();

    const twoFactorAuth: TwoFactorAuth = {
      id: this.generateId(),
      userId,
      method: {
        ...methodConfig,
        config: { ...methodConfig.config, ...config },
      },
      secret,
      backupCodes,
      isEnabled: true,
      createdAt: new Date(),
      deviceTrusted: false,
    };

    this.twoFactorAuths.set(twoFactorAuth.id, twoFactorAuth);
    this.saveTwoFactorAuths();

    // Log 2FA enablement
    this.notifyListeners({
      type: "2fa_enabled",
      userId,
      method,
      timestamp: new Date(),
      details: { twoFactorAuthId: twoFactorAuth.id },
    });

    return twoFactorAuth;
  }

  // Disable 2FA for a user
  async disableTwoFactor(userId: string): Promise<boolean> {
    const user2FA = Array.from(this.twoFactorAuths.values()).find(
      (tfa) => tfa.userId === userId && tfa.isEnabled
    );

    if (!user2FA) return false;

    user2FA.isEnabled = false;
    this.twoFactorAuths.set(user2FA.id, user2FA);
    this.saveTwoFactorAuths();

    // Log 2FA disablement
    this.notifyListeners({
      type: "2fa_disabled",
      userId,
      method: user2FA.method.type,
      timestamp: new Date(),
      details: { twoFactorAuthId: user2FA.id },
    });

    return true;
  }

  // Generate verification code
  async generateVerificationCode(
    userId: string,
    method: TwoFactorMethod["type"],
    ipAddress: string,
    userAgent: string
  ): Promise<TwoFactorVerification> {
    const user2FA = Array.from(this.twoFactorAuths.values()).find(
      (tfa) =>
        tfa.userId === userId && tfa.isEnabled && tfa.method.type === method
    );

    if (!user2FA) {
      throw new Error("2FA not enabled for this user or method");
    }

    const code = await this.generateCode(method);
    const verification: TwoFactorVerification = {
      id: this.generateId(),
      userId,
      method,
      code,
      expiresAt: new Date(Date.now() + 5 * 60 * 1000), // 5 minutes
      attempts: 0,
      maxAttempts: 3,
      isUsed: false,
      ipAddress,
      userAgent,
    };

    this.verifications.set(verification.id, verification);
    this.saveVerifications();

    // Send verification code based on method
    await this.sendVerificationCode(userId, method, code, user2FA);

    return verification;
  }

  // Verify 2FA code
  async verifyCode(
    verificationId: string,
    code: string,
    trustDevice: boolean = false
  ): Promise<TwoFactorSession> {
    const verification = this.verifications.get(verificationId);
    if (!verification) {
      throw new Error("Invalid verification ID");
    }

    if (verification.isUsed) {
      throw new Error("Verification already used");
    }

    if (verification.expiresAt < new Date()) {
      throw new Error("Verification expired");
    }

    if (verification.attempts >= verification.maxAttempts) {
      throw new Error("Too many attempts");
    }

    verification.attempts++;
    this.verifications.set(verificationId, verification);

    if (verification.code !== code) {
      throw new Error("Invalid code");
    }

    // Mark verification as used
    verification.isUsed = true;
    this.verifications.set(verificationId, verification);

    // Create 2FA session
    const session: TwoFactorSession = {
      id: this.generateId(),
      userId: verification.userId,
      sessionId: this.generateId(), // This would be the actual session ID
      isVerified: true,
      verifiedAt: new Date(),
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
      method: verification.method,
      deviceTrusted: trustDevice,
    };

    this.sessions.set(session.id, session);
    this.saveSessions();

    // Update user 2FA if device is trusted
    if (trustDevice) {
      const user2FA = Array.from(this.twoFactorAuths.values()).find(
        (tfa) => tfa.userId === verification.userId
      );
      if (user2FA) {
        user2FA.deviceTrusted = true;
        user2FA.trustedDeviceExpiry = new Date(
          Date.now() + 30 * 24 * 60 * 60 * 1000
        ); // 30 days
        this.twoFactorAuths.set(user2FA.id, user2FA);
        this.saveTwoFactorAuths();
      }
    }

    // Log successful verification
    this.notifyListeners({
      type: "2fa_verified",
      userId: verification.userId,
      method: verification.method,
      timestamp: new Date(),
      details: {
        verificationId,
        sessionId: session.id,
        deviceTrusted: trustDevice,
      },
    });

    return session;
  }

  // Verify backup code
  async verifyBackupCode(
    userId: string,
    backupCode: string,
    ipAddress: string,
    userAgent: string
  ): Promise<TwoFactorSession> {
    const user2FA = Array.from(this.twoFactorAuths.values()).find(
      (tfa) => tfa.userId === userId && tfa.isEnabled
    );

    if (!user2FA) {
      throw new Error("2FA not enabled for this user");
    }

    const codeIndex = user2FA.backupCodes.indexOf(backupCode);
    if (codeIndex === -1) {
      throw new Error("Invalid backup code");
    }

    // Remove used backup code
    user2FA.backupCodes.splice(codeIndex, 1);
    this.twoFactorAuths.set(user2FA.id, user2FA);
    this.saveTwoFactorAuths();

    // Create session
    const session: TwoFactorSession = {
      id: this.generateId(),
      userId,
      sessionId: this.generateId(),
      isVerified: true,
      verifiedAt: new Date(),
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      method: user2FA.method.type,
      deviceTrusted: false,
    };

    this.sessions.set(session.id, session);
    this.saveSessions();

    // Log backup code usage
    this.notifyListeners({
      type: "backup_code_used",
      userId,
      method: user2FA.method.type,
      timestamp: new Date(),
      details: {
        sessionId: session.id,
        remainingCodes: user2FA.backupCodes.length,
      },
    });

    return session;
  }

  // Check if user has 2FA enabled
  async isTwoFactorEnabled(userId: string): Promise<boolean> {
    const user2FA = Array.from(this.twoFactorAuths.values()).find(
      (tfa) => tfa.userId === userId && tfa.isEnabled
    );
    return !!user2FA;
  }

  // Get user's 2FA settings
  async getUserTwoFactor(userId: string): Promise<TwoFactorAuth | null> {
    return (
      Array.from(this.twoFactorAuths.values()).find(
        (tfa) => tfa.userId === userId && tfa.isEnabled
      ) || null
    );
  }

  // Validate 2FA session
  async validateSession(sessionId: string): Promise<TwoFactorSession | null> {
    const session = this.sessions.get(sessionId);
    if (!session || session.expiresAt < new Date()) {
      return null;
    }
    return session;
  }

  // Generate new backup codes
  async regenerateBackupCodes(userId: string): Promise<string[]> {
    const user2FA = Array.from(this.twoFactorAuths.values()).find(
      (tfa) => tfa.userId === userId && tfa.isEnabled
    );

    if (!user2FA) {
      throw new Error("2FA not enabled for this user");
    }

    user2FA.backupCodes = await this.generateBackupCodes();
    this.twoFactorAuths.set(user2FA.id, user2FA);
    this.saveTwoFactorAuths();

    return user2FA.backupCodes;
  }

  // Private helper methods
  private async generateSecret(
    method: TwoFactorMethod["type"]
  ): Promise<string> {
    switch (method) {
      case "totp":
        // Generate TOTP secret (in production, use a proper crypto library)
        return this.generateRandomString(
          32,
          "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567"
        );
      case "sms":
      case "email":
        return this.generateRandomString(32);
      case "push":
        return this.generateRandomString(32);
      case "hardware_key":
        return this.generateRandomString(32);
      default:
        throw new Error(`Unsupported method: ${method}`);
    }
  }

  private async generateCode(method: TwoFactorMethod["type"]): Promise<string> {
    switch (method) {
      case "totp":
        // Generate TOTP code (in production, use a proper TOTP library)
        return Math.floor(100000 + Math.random() * 900000).toString();
      case "sms":
      case "email":
        return Math.floor(100000 + Math.random() * 900000).toString();
      case "push":
        return this.generateRandomString(8);
      case "hardware_key":
        return this.generateRandomString(8);
      default:
        throw new Error(`Unsupported method: ${method}`);
    }
  }

  private async generateBackupCodes(): Promise<string[]> {
    const codes: string[] = [];
    for (let i = 0; i < 10; i++) {
      codes.push(
        this.generateRandomString(8, "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789")
      );
    }
    return codes;
  }

  private generateRandomString(
    length: number,
    charset: string = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789"
  ): string {
    let result = "";
    for (let i = 0; i < length; i++) {
      result += charset.charAt(Math.floor(Math.random() * charset.length));
    }
    return result;
  }

  private async sendVerificationCode(
    userId: string,
    method: TwoFactorMethod["type"],
    code: string,
    user2FA: TwoFactorAuth
  ): Promise<void> {
    // This would integrate with your notification system
    console.log(
      `Sending ${method} verification code ${code} to user ${userId}`
    );

    // In a real implementation:
    // - For SMS: Use SMS service
    // - For Email: Use email service
    // - For Push: Use push notification service
    // - For TOTP: User would use their authenticator app
    // - For Hardware: User would use their hardware key
  }

  // Event listeners
  subscribe(callback: (event: TwoFactorEvent) => void): () => void {
    this.eventListeners.push(callback);

    return () => {
      const index = this.eventListeners.indexOf(callback);
      if (index > -1) {
        this.eventListeners.splice(index, 1);
      }
    };
  }

  private notifyListeners(event: TwoFactorEvent): void {
    this.eventListeners.forEach((callback) => callback(event));
  }

  // Utility methods
  private saveTwoFactorAuths(): void {
    const auths = Array.from(this.twoFactorAuths.values());
    localStorage.setItem("two-factor-auths", JSON.stringify(auths));
  }

  private saveVerifications(): void {
    const verifications = Array.from(this.verifications.values());
    localStorage.setItem(
      "two-factor-verifications",
      JSON.stringify(verifications)
    );
  }

  private saveSessions(): void {
    const sessions = Array.from(this.sessions.values());
    localStorage.setItem("two-factor-sessions", JSON.stringify(sessions));
  }

  private loadTwoFactorAuths(): void {
    const saved = localStorage.getItem("two-factor-auths");
    if (saved) {
      try {
        const auths = JSON.parse(saved);
        auths.forEach((auth: TwoFactorAuth) => {
          auth.createdAt = new Date(auth.createdAt);
          if (auth.lastUsed) auth.lastUsed = new Date(auth.lastUsed);
          if (auth.trustedDeviceExpiry)
            auth.trustedDeviceExpiry = new Date(auth.trustedDeviceExpiry);
          this.twoFactorAuths.set(auth.id, auth);
        });
      } catch (error) {
        console.error("Failed to load 2FA auths:", error);
      }
    }
  }

  private loadVerifications(): void {
    const saved = localStorage.getItem("two-factor-verifications");
    if (saved) {
      try {
        const verifications = JSON.parse(saved);
        verifications.forEach((verification: TwoFactorVerification) => {
          verification.expiresAt = new Date(verification.expiresAt);
          this.verifications.set(verification.id, verification);
        });
      } catch (error) {
        console.error("Failed to load 2FA verifications:", error);
      }
    }
  }

  private loadSessions(): void {
    const saved = localStorage.getItem("two-factor-sessions");
    if (saved) {
      try {
        const sessions = JSON.parse(saved);
        sessions.forEach((session: TwoFactorSession) => {
          if (session.verifiedAt)
            session.verifiedAt = new Date(session.verifiedAt);
          session.expiresAt = new Date(session.expiresAt);
          this.sessions.set(session.id, session);
        });
      } catch (error) {
        console.error("Failed to load 2FA sessions:", error);
      }
    }
  }

  private startCleanup(): void {
    // Clean up expired verifications and sessions every 5 minutes
    setInterval(() => {
      this.cleanupExpiredData();
    }, 5 * 60 * 1000);
  }

  private cleanupExpiredData(): void {
    const now = new Date();
    let cleanedCount = 0;

    // Clean up expired verifications
    for (const [id, verification] of this.verifications.entries()) {
      if (verification.expiresAt < now) {
        this.verifications.delete(id);
        cleanedCount++;
      }
    }

    // Clean up expired sessions
    for (const [id, session] of this.sessions.entries()) {
      if (session.expiresAt < now) {
        this.sessions.delete(id);
        cleanedCount++;
      }
    }

    if (cleanedCount > 0) {
      this.saveVerifications();
      this.saveSessions();
      console.log(`Cleaned up ${cleanedCount} expired 2FA records`);
    }
  }

  private generateId(): string {
    return `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // Get available methods
  getAvailableMethods(): TwoFactorMethod[] {
    return DEFAULT_2FA_METHODS;
  }
}

// Two-factor event interface
export interface TwoFactorEvent {
  type: "2fa_enabled" | "2fa_disabled" | "2fa_verified" | "backup_code_used";
  userId: string;
  method: TwoFactorMethod["type"];
  timestamp: Date;
  details: Record<string, unknown>;
}

// React hook for 2FA
export function useTwoFactorAuth() {
  const [service] = useState(() => new TwoFactorAuthService());
  const [isEnabled, setIsEnabled] = useState(false);
  const [twoFactorAuth, setTwoFactorAuth] = useState<TwoFactorAuth | null>(
    null
  );
  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);

  const enableTwoFactor = async (
    method: TwoFactorMethod["type"],
    config?: Record<string, unknown>
  ) => {
    if (!userId) throw new Error("User ID not set");

    setLoading(true);
    try {
      const auth = await service.enableTwoFactor(userId, method, config);
      setTwoFactorAuth(auth);
      setIsEnabled(true);
      return auth;
    } catch (error) {
      console.error("Failed to enable 2FA:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const disableTwoFactor = async () => {
    if (!userId) throw new Error("User ID not set");

    setLoading(true);
    try {
      const success = await service.disableTwoFactor(userId);
      if (success) {
        setTwoFactorAuth(null);
        setIsEnabled(false);
      }
      return success;
    } catch (error) {
      console.error("Failed to disable 2FA:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const generateVerificationCode = async (
    method: TwoFactorMethod["type"],
    ipAddress: string,
    userAgent: string
  ) => {
    if (!userId) throw new Error("User ID not set");

    setLoading(true);
    try {
      return await service.generateVerificationCode(
        userId,
        method,
        ipAddress,
        userAgent
      );
    } catch (error) {
      console.error("Failed to generate verification code:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const verifyCode = async (
    verificationId: string,
    code: string,
    trustDevice?: boolean
  ) => {
    setLoading(true);
    try {
      return await service.verifyCode(verificationId, code, trustDevice);
    } catch (error) {
      console.error("Failed to verify code:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const verifyBackupCode = async (
    backupCode: string,
    ipAddress: string,
    userAgent: string
  ) => {
    if (!userId) throw new Error("User ID not set");

    setLoading(true);
    try {
      return await service.verifyBackupCode(
        userId,
        backupCode,
        ipAddress,
        userAgent
      );
    } catch (error) {
      console.error("Failed to verify backup code:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const regenerateBackupCodes = async () => {
    if (!userId) throw new Error("User ID not set");

    setLoading(true);
    try {
      return await service.regenerateBackupCodes(userId);
    } catch (error) {
      console.error("Failed to regenerate backup codes:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const loadUserTwoFactor = async (uid: string) => {
    setUserId(uid);
    setLoading(true);
    try {
      const auth = await service.getUserTwoFactor(uid);
      setTwoFactorAuth(auth);
      setIsEnabled(!!auth);
    } catch (error) {
      console.error("Failed to load user 2FA:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (userId) {
      loadUserTwoFactor(userId);
    }
  }, [userId]);

  return {
    isEnabled,
    twoFactorAuth,
    loading,
    enableTwoFactor,
    disableTwoFactor,
    generateVerificationCode,
    verifyCode,
    verifyBackupCode,
    regenerateBackupCodes,
    loadUserTwoFactor,
    getAvailableMethods: () => service.getAvailableMethods(),
    service,
  };
}

// React component for 2FA setup
export function TwoFactorSetup({
  userId,
  onComplete,
}: {
  userId: string;
  onComplete: (auth: TwoFactorAuth) => void;
}) {
  const {
    enableTwoFactor,
    verifyCode,
    loading,
    getAvailableMethods,
    twoFactorAuth,
  } = useTwoFactorAuth();
  const [selectedMethod, setSelectedMethod] =
    useState<TwoFactorMethod["type"]>("totp");
  const [step, setStep] = useState<"select" | "setup" | "verify">("select");
  const [verificationId, setVerificationId] = useState<string>("");
  const [qrCode, setQrCode] = useState<string>("");
  const [secret, setSecret] = useState<string>("");

  const methods = getAvailableMethods();

  const handleMethodSelect = async (method: TwoFactorMethod["type"]) => {
    setSelectedMethod(method);
    setStep("setup");

    if (method === "totp") {
      // Generate QR code for TOTP
      const tempSecret = "JBSWY3DPEHPK3PXP"; // In production, generate real secret
      setSecret(tempSecret);
      const qrData = `otpauth://totp/Transport%20System:user@example.com?secret=${tempSecret}&issuer=Transport%20Management%20System`;
      setQrCode(qrData);
    }
  };

  const handleEnable = async () => {
    try {
      const auth = await enableTwoFactor(selectedMethod);
      setStep("verify");

      // Generate verification code for testing
      const verification = await enableTwoFactor(selectedMethod);
      setVerificationId(verification.id);
    } catch (error) {
      console.error("Failed to enable 2FA:", error);
    }
  };

  const handleVerify = async (code: string) => {
    try {
      const session = await verifyCode(verificationId, code, true);
      if (twoFactorAuth) {
        onComplete(twoFactorAuth);
      }
    } catch (error) {
      console.error("Failed to verify code:", error);
    }
  };

  return React.createElement(
    "div",
    {
      className: "max-w-md mx-auto space-y-6",
    },
    [
      React.createElement(
        "h2",
        { key: "title", className: "text-2xl font-bold text-center" },
        "Set Up Two-Factor Authentication"
      ),

      step === "select"
        ? React.createElement("div", { key: "select-step" }, [
            React.createElement(
              "p",
              { key: "description", className: "text-gray-600 mb-4" },
              "Choose a method for two-factor authentication to secure your account."
            ),
            React.createElement(
              "div",
              { key: "methods", className: "space-y-3" },
              methods.map((method) =>
                React.createElement(
                  "button",
                  {
                    key: method.type,
                    onClick: () => handleMethodSelect(method.type),
                    className:
                      "w-full p-4 border rounded-lg hover:bg-gray-50 text-left",
                  },
                  [
                    React.createElement(
                      "div",
                      {
                        key: "header",
                        className: "flex items-center space-x-3",
                      },
                      [
                        React.createElement(
                          "span",
                          { key: "icon", className: "text-2xl" },
                          method.icon
                        ),
                        React.createElement("div", { key: "info" }, [
                          React.createElement(
                            "div",
                            { key: "name", className: "font-medium" },
                            method.name
                          ),
                          React.createElement(
                            "div",
                            {
                              key: "description",
                              className: "text-sm text-gray-600",
                            },
                            method.description
                          ),
                        ]),
                      ]
                    ),
                  ]
                )
              )
            ),
          ])
        : null,

      step === "setup"
        ? React.createElement("div", { key: "setup-step" }, [
            React.createElement(
              "h3",
              { key: "subtitle", className: "text-lg font-medium mb-4" },
              `Set up ${methods.find((m) => m.type === selectedMethod)?.name}`
            ),

            selectedMethod === "totp"
              ? React.createElement(
                  "div",
                  { key: "totp-setup", className: "space-y-4" },
                  [
                    React.createElement(
                      "div",
                      { key: "qr-container", className: "text-center" },
                      [
                        React.createElement(
                          "div",
                          {
                            key: "qr-code",
                            className:
                              "w-48 h-48 mx-auto bg-gray-100 rounded-lg flex items-center justify-center",
                          },
                          "QR Code (In production, use QR code library)"
                        ),
                        React.createElement(
                          "p",
                          {
                            key: "qr-instructions",
                            className: "text-sm text-gray-600 mt-2",
                          },
                          "Scan this QR code with your authenticator app"
                        ),
                      ]
                    ),
                    React.createElement(
                      "div",
                      {
                        key: "secret",
                        className: "p-3 bg-gray-100 rounded-lg",
                      },
                      [
                        React.createElement(
                          "p",
                          {
                            key: "secret-label",
                            className: "text-sm font-medium",
                          },
                          "Manual entry key:"
                        ),
                        React.createElement(
                          "code",
                          { key: "secret-value", className: "text-sm" },
                          secret
                        ),
                      ]
                    ),
                  ]
                )
              : React.createElement("div", { key: "other-setup" }, [
                  React.createElement(
                    "p",
                    { key: "instructions", className: "text-gray-600" },
                    `Follow the instructions for ${
                      methods.find((m) => m.type === selectedMethod)?.name
                    }`
                  ),
                ]),

            React.createElement(
              "button",
              {
                key: "enable-button",
                onClick: handleEnable,
                disabled: loading,
                className:
                  "w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 disabled:opacity-50",
              },
              loading ? "Setting up..." : "Continue"
            ),
          ])
        : null,

      step === "verify"
        ? React.createElement("div", { key: "verify-step" }, [
            React.createElement(
              "h3",
              { key: "subtitle", className: "text-lg font-medium mb-4" },
              "Verify Setup"
            ),
            React.createElement(
              "p",
              { key: "instructions", className: "text-gray-600 mb-4" },
              "Enter the verification code to complete setup"
            ),
            React.createElement(TwoFactorVerificationForm, {
              key: "verification-form",
              onSubmit: handleVerify,
              onCancel: () => setStep("select"),
            }),
          ])
        : null,
    ]
  );
}

// React component for 2FA verification form
export function TwoFactorVerificationForm({
  onSubmit,
  onCancel,
  showTrustDevice = true,
}: {
  onSubmit: (code: string) => void;
  onCancel?: () => void;
  showTrustDevice?: boolean;
}) {
  const [code, setCode] = useState("");
  const [trustDevice, setTrustDevice] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onSubmit(code);
    } finally {
      setLoading(false);
    }
  };

  return React.createElement(
    "form",
    { onSubmit: handleSubmit, className: "space-y-4" },
    [
      React.createElement("div", { key: "code-input" }, [
        React.createElement(
          "label",
          {
            key: "label",
            className: "block text-sm font-medium text-gray-700 mb-2",
          },
          "Verification Code"
        ),
        React.createElement("input", {
          key: "input",
          type: "text",
          value: code,
          onChange: (e) => setCode((e.target as HTMLInputElement).value),
          placeholder: "Enter 6-digit code",
          className:
            "w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500",
          maxLength: 6,
          required: true,
        }),
      ]),

      showTrustDevice
        ? React.createElement("div", { key: "trust-device" }, [
            React.createElement(
              "label",
              {
                key: "checkbox-label",
                className: "flex items-center space-x-2",
              },
              [
                React.createElement("input", {
                  key: "checkbox",
                  type: "checkbox",
                  checked: trustDevice,
                  onChange: (e) =>
                    setTrustDevice((e.target as HTMLInputElement).checked),
                  className:
                    "rounded border-gray-300 text-blue-600 focus:ring-blue-500",
                }),
                React.createElement(
                  "span",
                  { key: "checkbox-text", className: "text-sm text-gray-700" },
                  "Trust this device for 30 days"
                ),
              ]
            ),
          ])
        : null,

      React.createElement(
        "div",
        { key: "actions", className: "flex space-x-3" },
        [
          onCancel
            ? React.createElement(
                "button",
                {
                  key: "cancel",
                  type: "button",
                  onClick: onCancel,
                  className:
                    "flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50",
                },
                "Cancel"
              )
            : null,

          React.createElement(
            "button",
            {
              key: "submit",
              type: "submit",
              disabled: loading || !code,
              className:
                "flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 disabled:opacity-50",
            },
            loading ? "Verifying..." : "Verify"
          ),
        ]
      ),
    ]
  );
}
