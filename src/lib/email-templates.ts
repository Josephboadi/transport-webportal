import { useState } from "react";

// Email template types and configurations
export interface EmailTemplate {
  id: string;
  name: string;
  subject: string;
  htmlContent: string;
  textContent: string;
  variables: EmailVariable[];
  category: EmailCategory;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface EmailVariable {
  name: string;
  type: "string" | "number" | "date" | "boolean" | "url";
  description: string;
  required: boolean;
  defaultValue?: string;
}

export interface EmailCategory {
  id: string;
  name: string;
  description: string;
}

export interface EmailNotificationPreference {
  userId: string;
  templateId: string;
  enabled: boolean;
  frequency: "immediate" | "daily" | "weekly" | "monthly";
  channels: ("email" | "push" | "sms")[];
}

export interface EmailSendResult {
  success: boolean;
  messageId?: string;
  error?: string;
  deliveryStatus?:
    | "sent"
    | "delivered"
    | "bounced"
    | "complained"
    | "unsubscribed";
}

type EmailTemplateVariableValue = string | number | boolean | Date;

interface EmailData {
  from: string;
  to: string[];
  cc?: string[];
  bcc?: string[];
  subject: string;
  html: string;
  text: string;
  attachments?: Array<{
    filename: string;
    content: Buffer | string;
    contentType?: string;
  }>;
}

// Default email categories
export const DEFAULT_EMAIL_CATEGORIES: EmailCategory[] = [
  {
    id: "booking",
    name: "Booking Notifications",
    description:
      "Emails related to booking confirmations, updates, and cancellations",
  },
  {
    id: "payment",
    name: "Payment Notifications",
    description: "Emails for payment confirmations, failures, and receipts",
  },
  {
    id: "trip",
    name: "Trip Updates",
    description: "Trip status updates, delays, and schedule changes",
  },
  {
    id: "account",
    name: "Account Management",
    description: "Account verification, password resets, and profile updates",
  },
  {
    id: "marketing",
    name: "Marketing",
    description: "Promotional emails and newsletters",
  },
  {
    id: "system",
    name: "System Notifications",
    description: "System maintenance, updates, and important announcements",
  },
];

// Default email templates
export const DEFAULT_EMAIL_TEMPLATES: Omit<
  EmailTemplate,
  "id" | "createdAt" | "updatedAt"
>[] = [
  {
    name: "Booking Confirmation",
    subject: "Booking Confirmed - {{bookingReference}}",
    htmlContent: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Booking Confirmation</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #007bff; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background: #f9f9f9; }
          .booking-details { background: white; padding: 15px; border-radius: 5px; margin: 20px 0; }
          .footer { text-align: center; padding: 20px; font-size: 12px; color: #666; }
          .btn { display: inline-block; padding: 10px 20px; background: #007bff; color: white; text-decoration: none; border-radius: 5px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Booking Confirmed!</h1>
          </div>
          <div class="content">
            <p>Dear {{passengerName}},</p>
            <p>Your booking has been confirmed successfully. Here are your booking details:</p>
            
            <div class="booking-details">
              <h3>Booking Information</h3>
              <p><strong>Reference:</strong> {{bookingReference}}</p>
              <p><strong>Route:</strong> {{routeName}}</p>
              <p><strong>Date:</strong> {{tripDate}}</p>
              <p><strong>Departure Time:</strong> {{departureTime}}</p>
              <p><strong>Seats:</strong> {{seatNumbers}}</p>
              <p><strong>Total Amount:</strong> {{totalAmount}}</p>
            </div>
            
            <p>Please arrive at the departure point at least 15 minutes before departure time.</p>
            <p>You can view your booking details by clicking the button below:</p>
            <p style="text-align: center;">
              <a href="{{bookingUrl}}" class="btn">View Booking</a>
            </p>
          </div>
          <div class="footer">
            <p>Thank you for choosing our service!</p>
            <p>If you have any questions, please contact our support team.</p>
          </div>
        </div>
      </body>
      </html>
    `,
    textContent: `
      Booking Confirmation
      
      Dear {{passengerName}},
      
      Your booking has been confirmed successfully.
      
      Booking Reference: {{bookingReference}}
      Route: {{routeName}}
      Date: {{tripDate}}
      Departure Time: {{departureTime}}
      Seats: {{seatNumbers}}
      Total Amount: {{totalAmount}}
      
      Please arrive at the departure point at least 15 minutes before departure time.
      
      View your booking: {{bookingUrl}}
      
      Thank you for choosing our service!
    `,
    variables: [
      {
        name: "passengerName",
        type: "string",
        description: "Passenger's full name",
        required: true,
      },
      {
        name: "bookingReference",
        type: "string",
        description: "Unique booking reference",
        required: true,
      },
      {
        name: "routeName",
        type: "string",
        description: "Name of the route",
        required: true,
      },
      {
        name: "tripDate",
        type: "date",
        description: "Date of the trip",
        required: true,
      },
      {
        name: "departureTime",
        type: "string",
        description: "Departure time",
        required: true,
      },
      {
        name: "seatNumbers",
        type: "string",
        description: "Assigned seat numbers",
        required: true,
      },
      {
        name: "totalAmount",
        type: "string",
        description: "Total amount paid",
        required: true,
      },
      {
        name: "bookingUrl",
        type: "url",
        description: "URL to view booking details",
        required: true,
      },
    ],
    category: DEFAULT_EMAIL_CATEGORIES[0],
    isActive: true,
  },
  {
    name: "Payment Confirmation",
    subject: "Payment Successful - {{paymentReference}}",
    htmlContent: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Payment Confirmation</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #28a745; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background: #f9f9f9; }
          .payment-details { background: white; padding: 15px; border-radius: 5px; margin: 20px 0; }
          .footer { text-align: center; padding: 20px; font-size: 12px; color: #666; }
          .success-icon { font-size: 48px; color: #28a745; text-align: center; margin: 20px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Payment Successful!</h1>
          </div>
          <div class="content">
            <div class="success-icon">✓</div>
            <p>Dear {{customerName}},</p>
            <p>Your payment has been processed successfully. Here are your payment details:</p>
            
            <div class="payment-details">
              <h3>Payment Information</h3>
              <p><strong>Payment Reference:</strong> {{paymentReference}}</p>
              <p><strong>Booking Reference:</strong> {{bookingReference}}</p>
              <p><strong>Amount:</strong> {{amount}}</p>
              <p><strong>Payment Method:</strong> {{paymentMethod}}</p>
              <p><strong>Payment Date:</strong> {{paymentDate}}</p>
              <p><strong>Status:</strong> <span style="color: #28a745;">Completed</span></p>
            </div>
            
            <p>A receipt has been generated for your records. You can download it from your account.</p>
          </div>
          <div class="footer">
            <p>Thank you for your payment!</p>
            <p>If you have any questions, please contact our support team.</p>
          </div>
        </div>
      </body>
      </html>
    `,
    textContent: `
      Payment Confirmation
      
      Dear {{customerName}},
      
      Your payment has been processed successfully.
      
      Payment Reference: {{paymentReference}}
      Booking Reference: {{bookingReference}}
      Amount: {{amount}}
      Payment Method: {{paymentMethod}}
      Payment Date: {{paymentDate}}
      Status: Completed
      
      A receipt has been generated for your records.
      
      Thank you for your payment!
    `,
    variables: [
      {
        name: "customerName",
        type: "string",
        description: "Customer's full name",
        required: true,
      },
      {
        name: "paymentReference",
        type: "string",
        description: "Unique payment reference",
        required: true,
      },
      {
        name: "bookingReference",
        type: "string",
        description: "Related booking reference",
        required: true,
      },
      {
        name: "amount",
        type: "string",
        description: "Payment amount",
        required: true,
      },
      {
        name: "paymentMethod",
        type: "string",
        description: "Payment method used",
        required: true,
      },
      {
        name: "paymentDate",
        type: "date",
        description: "Date of payment",
        required: true,
      },
    ],
    category: DEFAULT_EMAIL_CATEGORIES[1],
    isActive: true,
  },
  {
    name: "Password Reset",
    subject: "Reset Your Password",
    htmlContent: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Password Reset</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #dc3545; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background: #f9f9f9; }
          .reset-info { background: white; padding: 15px; border-radius: 5px; margin: 20px 0; }
          .footer { text-align: center; padding: 20px; font-size: 12px; color: #666; }
          .btn { display: inline-block; padding: 10px 20px; background: #dc3545; color: white; text-decoration: none; border-radius: 5px; }
          .warning { background: #fff3cd; border: 1px solid #ffeaa7; padding: 10px; border-radius: 5px; margin: 20px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Password Reset Request</h1>
          </div>
          <div class="content">
            <p>Dear {{userName}},</p>
            <p>We received a request to reset your password. If you didn't make this request, you can safely ignore this email.</p>
            
            <div class="reset-info">
              <h3>Reset Your Password</h3>
              <p>Click the button below to reset your password:</p>
              <p style="text-align: center;">
                <a href="{{resetUrl}}" class="btn">Reset Password</a>
              </p>
              <p><strong>This link will expire in {{expiryHours}} hours.</strong></p>
            </div>
            
            <div class="warning">
              <p><strong>Security Notice:</strong></p>
              <ul>
                <li>Never share this link with anyone</li>
                <li>We will never ask for your password via email</li>
                <li>If you didn't request this reset, please contact support immediately</li>
              </ul>
            </div>
          </div>
          <div class="footer">
            <p>Stay safe and secure!</p>
            <p>If you have any questions, please contact our support team.</p>
          </div>
        </div>
      </body>
      </html>
    `,
    textContent: `
      Password Reset Request
      
      Dear {{userName}},
      
      We received a request to reset your password. If you didn't make this request, you can safely ignore this email.
      
      Reset your password: {{resetUrl}}
      
      This link will expire in {{expiryHours}} hours.
      
      Security Notice:
      - Never share this link with anyone
      - We will never ask for your password via email
      - If you didn't request this reset, please contact support immediately
      
      Stay safe and secure!
    `,
    variables: [
      {
        name: "userName",
        type: "string",
        description: "User's name or email",
        required: true,
      },
      {
        name: "resetUrl",
        type: "url",
        description: "Password reset URL",
        required: true,
      },
      {
        name: "expiryHours",
        type: "number",
        description: "Link expiry time in hours",
        required: true,
        defaultValue: "24",
      },
    ],
    category: DEFAULT_EMAIL_CATEGORIES[2],
    isActive: true,
  },
  {
    name: "Trip Delay Notification",
    subject: "Trip Delay Alert - {{routeName}}",
    htmlContent: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Trip Delay Alert</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #ffc107; color: #333; padding: 20px; text-align: center; }
          .content { padding: 20px; background: #f9f9f9; }
          .delay-info { background: white; padding: 15px; border-radius: 5px; margin: 20px 0; }
          .footer { text-align: center; padding: 20px; font-size: 12px; color: #666; }
          .alert-icon { font-size: 48px; color: #ffc107; text-align: center; margin: 20px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Trip Delay Alert</h1>
          </div>
          <div class="content">
            <div class="alert-icon">⚠</div>
            <p>Dear {{passengerName}},</p>
            <p>We regret to inform you that your trip has been delayed. Here are the updated details:</p>
            
            <div class="delay-info">
              <h3>Updated Trip Information</h3>
              <p><strong>Route:</strong> {{routeName}}</p>
              <p><strong>Original Departure Time:</strong> {{originalDepartureTime}}</p>
              <p><strong>New Departure Time:</strong> {{newDepartureTime}}</p>
              <p><strong>Delay Duration:</strong> {{delayDuration}}</p>
              <p><strong>Reason:</strong> {{delayReason}}</p>
              <p><strong>Booking Reference:</strong> {{bookingReference}}</p>
            </div>
            
            <p>We apologize for any inconvenience caused. Our team is working to minimize the delay.</p>
            <p>You can track your trip status in real-time using our mobile app.</p>
          </div>
          <div class="footer">
            <p>Thank you for your patience!</p>
            <p>If you have any questions, please contact our support team.</p>
          </div>
        </div>
      </body>
      </html>
    `,
    textContent: `
      Trip Delay Alert
      
      Dear {{passengerName}},
      
      We regret to inform you that your trip has been delayed.
      
      Route: {{routeName}}
      Original Departure Time: {{originalDepartureTime}}
      New Departure Time: {{newDepartureTime}}
      Delay Duration: {{delayDuration}}
      Reason: {{delayReason}}
      Booking Reference: {{bookingReference}}
      
      We apologize for any inconvenience caused.
      
      Thank you for your patience!
    `,
    variables: [
      {
        name: "passengerName",
        type: "string",
        description: "Passenger's full name",
        required: true,
      },
      {
        name: "routeName",
        type: "string",
        description: "Name of the route",
        required: true,
      },
      {
        name: "originalDepartureTime",
        type: "string",
        description: "Original departure time",
        required: true,
      },
      {
        name: "newDepartureTime",
        type: "string",
        description: "New departure time",
        required: true,
      },
      {
        name: "delayDuration",
        type: "string",
        description: "Duration of delay",
        required: true,
      },
      {
        name: "delayReason",
        type: "string",
        description: "Reason for delay",
        required: true,
      },
      {
        name: "bookingReference",
        type: "string",
        description: "Booking reference",
        required: true,
      },
    ],
    category: DEFAULT_EMAIL_CATEGORIES[2],
    isActive: true,
  },
];

// Email template service
export class EmailTemplateService {
  private templates: Map<string, EmailTemplate> = new Map();
  private categories: Map<string, EmailCategory> = new Map();

  constructor() {
    this.initializeDefaultCategories();
    this.initializeDefaultTemplates();
  }

  private initializeDefaultCategories() {
    DEFAULT_EMAIL_CATEGORIES.forEach((category) => {
      this.categories.set(category.id, category);
    });
  }

  private initializeDefaultTemplates() {
    DEFAULT_EMAIL_TEMPLATES.forEach((template, index) => {
      const fullTemplate: EmailTemplate = {
        ...template,
        id: `template_${index + 1}`,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      this.templates.set(fullTemplate.id, fullTemplate);
    });
  }

  // Template management
  async createTemplate(
    template: Omit<EmailTemplate, "id" | "createdAt" | "updatedAt">
  ): Promise<EmailTemplate> {
    const newTemplate: EmailTemplate = {
      ...template,
      id: this.generateId(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.templates.set(newTemplate.id, newTemplate);
    return newTemplate;
  }

  async updateTemplate(
    id: string,
    updates: Partial<EmailTemplate>
  ): Promise<EmailTemplate | null> {
    const template = this.templates.get(id);
    if (!template) return null;

    const updatedTemplate: EmailTemplate = {
      ...template,
      ...updates,
      updatedAt: new Date(),
    };

    this.templates.set(id, updatedTemplate);
    return updatedTemplate;
  }

  async deleteTemplate(id: string): Promise<boolean> {
    return this.templates.delete(id);
  }

  async getTemplate(id: string): Promise<EmailTemplate | null> {
    return this.templates.get(id) || null;
  }

  async getTemplates(categoryId?: string): Promise<EmailTemplate[]> {
    const templates = Array.from(this.templates.values());
    return categoryId
      ? templates.filter((t) => t.category.id === categoryId)
      : templates;
  }

  // Category management
  async createCategory(
    category: Omit<EmailCategory, "id">
  ): Promise<EmailCategory> {
    const newCategory: EmailCategory = {
      ...category,
      id: this.generateId(),
    };

    this.categories.set(newCategory.id, newCategory);
    return newCategory;
  }

  async getCategories(): Promise<EmailCategory[]> {
    return Array.from(this.categories.values());
  }

  // Template rendering
  renderTemplate(
    templateId: string,
    variables: Record<string, EmailTemplateVariableValue>
  ): { html: string; text: string } {
    const template = this.templates.get(templateId);
    if (!template) {
      throw new Error(`Template ${templateId} not found`);
    }

    const renderedHtml = this.replaceVariables(template.htmlContent, variables);
    const renderedText = this.replaceVariables(template.textContent, variables);

    return { html: renderedHtml, text: renderedText };
  }

  private replaceVariables(
    content: string,
    variables: Record<string, EmailTemplateVariableValue>
  ): string {
    let rendered = content;

    Object.entries(variables).forEach(([key, value]) => {
      const placeholder = `{{${key}}}`;
      rendered = rendered.replace(new RegExp(placeholder, "g"), String(value));
    });

    return rendered;
  }

  // Template validation
  validateTemplate(template: EmailTemplate): {
    isValid: boolean;
    errors: string[];
  } {
    const errors: string[] = [];

    if (!template.name?.trim()) {
      errors.push("Template name is required");
    }

    if (!template.subject?.trim()) {
      errors.push("Subject is required");
    }

    if (!template.htmlContent?.trim()) {
      errors.push("HTML content is required");
    }

    if (!template.textContent?.trim()) {
      errors.push("Text content is required");
    }

    // Check for required variables in content
    template.variables.forEach((variable) => {
      if (variable.required) {
        const placeholder = `{{${variable.name}}}`;
        if (
          !template.htmlContent.includes(placeholder) &&
          !template.textContent.includes(placeholder)
        ) {
          errors.push(
            `Required variable '${variable.name}' is not used in template content`
          );
        }
      }
    });

    return { isValid: errors.length === 0, errors };
  }

  // Preview template
  previewTemplate(
    templateId: string,
    sampleVariables?: Record<string, EmailTemplateVariableValue>
  ): { html: string; text: string } {
    const template = this.templates.get(templateId);
    if (!template) {
      throw new Error(`Template ${templateId} not found`);
    }

    const variables: Record<string, EmailTemplateVariableValue> = {};

    // Use sample values or defaults
    template.variables.forEach((variable) => {
      variables[variable.name] =
        sampleVariables?.[variable.name] ||
        variable.defaultValue ||
        this.getDefaultValue(variable.type);
    });

    return this.renderTemplate(templateId, variables);
  }

  private getDefaultValue(type: EmailVariable["type"]): string {
    switch (type) {
      case "string":
        return "Sample Text";
      case "number":
        return "123";
      case "date":
        return new Date().toISOString();
      case "boolean":
        return "true";
      case "url":
        return "https://example.com";
      default:
        return "";
    }
  }

  private generateId(): string {
    return `template_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

// Email sending service
export class EmailService {
  private templateService: EmailTemplateService;
  private apiKey: string;
  private fromEmail: string;
  private fromName: string;

  constructor(config: { apiKey: string; fromEmail: string; fromName: string }) {
    this.apiKey = config.apiKey;
    this.fromEmail = config.fromEmail;
    this.fromName = config.fromName;
    this.templateService = new EmailTemplateService();
  }

  async sendEmail(
    to: string | string[],
    templateId: string,
    variables: Record<string, EmailTemplateVariableValue>,
    options: {
      cc?: string | string[];
      bcc?: string | string[];
      attachments?: Array<{
        filename: string;
        content: Buffer | string;
        contentType?: string;
      }>;
    } = {}
  ): Promise<EmailSendResult> {
    try {
      const { html, text } = this.templateService.renderTemplate(
        templateId,
        variables
      );

      const emailData = {
        from: `${this.fromName} <${this.fromEmail}>`,
        to: Array.isArray(to) ? to : [to],
        cc: options.cc
          ? Array.isArray(options.cc)
            ? options.cc
            : [options.cc]
          : undefined,
        bcc: options.bcc
          ? Array.isArray(options.bcc)
            ? options.bcc
            : [options.bcc]
          : undefined,
        subject: this.extractSubject(html),
        html,
        text,
        attachments: options.attachments,
      };

      // This would integrate with your email service provider (SendGrid, AWS SES, etc.)
      const result = await this.sendViaProvider(emailData);

      return {
        success: true,
        messageId: result.messageId,
        deliveryStatus: "sent",
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }

  async sendBulkEmail(
    recipients: Array<{
      email: string;
      variables: Record<string, EmailTemplateVariableValue>;
    }>,
    templateId: string,
    options: {
      batchSize?: number;
      delayBetweenBatches?: number;
    } = {}
  ): Promise<EmailSendResult[]> {
    const batchSize = options.batchSize || 100;
    const delay = options.delayBetweenBatches || 1000;
    const results: EmailSendResult[] = [];

    for (let i = 0; i < recipients.length; i += batchSize) {
      const batch = recipients.slice(i, i + batchSize);

      const batchPromises = batch.map((recipient) =>
        this.sendEmail(recipient.email, templateId, recipient.variables)
      );

      const batchResults = await Promise.all(batchPromises);
      results.push(...batchResults);

      // Add delay between batches to avoid rate limiting
      if (i + batchSize < recipients.length) {
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }

    return results;
  }

  private extractSubject(html: string): string {
    const titleMatch = html.match(/<title>(.*?)<\/title>/);
    return titleMatch ? titleMatch[1] : "No Subject";
  }

  private async sendViaProvider(
    emailData: EmailData
  ): Promise<{ messageId: string }> {
    // This would integrate with your actual email service provider
    // For now, return a mock response
    console.log("Sending email:", emailData);
    return {
      messageId: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    };
  }

  // Template management methods
  getTemplateService(): EmailTemplateService {
    return this.templateService;
  }
}

// Notification preferences service
export class NotificationPreferencesService {
  private preferences: Map<string, EmailNotificationPreference[]> = new Map();

  async setPreference(
    userId: string,
    preference: EmailNotificationPreference
  ): Promise<void> {
    const userPrefs = this.preferences.get(userId) || [];
    const existingIndex = userPrefs.findIndex(
      (p) => p.templateId === preference.templateId
    );

    if (existingIndex >= 0) {
      userPrefs[existingIndex] = preference;
    } else {
      userPrefs.push(preference);
    }

    this.preferences.set(userId, userPrefs);
  }

  async getPreferences(userId: string): Promise<EmailNotificationPreference[]> {
    return this.preferences.get(userId) || [];
  }

  async isNotificationEnabled(
    userId: string,
    templateId: string
  ): Promise<boolean> {
    const userPrefs = await this.getPreferences(userId);
    const preference = userPrefs.find((p) => p.templateId === templateId);
    return preference?.enabled ?? true; // Default to enabled
  }

  async getEnabledChannels(
    userId: string,
    templateId: string
  ): Promise<string[]> {
    const userPrefs = await this.getPreferences(userId);
    const preference = userPrefs.find((p) => p.templateId === templateId);
    return preference?.channels || ["email"]; // Default to email
  }
}

// React hook for email templates
export function useEmailTemplates() {
  const [templateService] = useState(() => new EmailTemplateService());
  const [templates, setTemplates] = useState<EmailTemplate[]>([]);
  const [categories, setCategories] = useState<EmailCategory[]>([]);
  const [loading, setLoading] = useState(false);

  const loadTemplates = async () => {
    setLoading(true);
    try {
      const [templateList, categoryList] = await Promise.all([
        templateService.getTemplates(),
        templateService.getCategories(),
      ]);
      setTemplates(templateList);
      setCategories(categoryList);
    } catch (error) {
      console.error("Failed to load templates:", error);
    } finally {
      setLoading(false);
    }
  };

  const createTemplate = async (
    template: Omit<EmailTemplate, "id" | "createdAt" | "updatedAt">
  ) => {
    const newTemplate = await templateService.createTemplate(template);
    setTemplates((prev) => [...prev, newTemplate]);
    return newTemplate;
  };

  const updateTemplate = async (
    id: string,
    updates: Partial<EmailTemplate>
  ) => {
    const updatedTemplate = await templateService.updateTemplate(id, updates);
    if (updatedTemplate) {
      setTemplates((prev) =>
        prev.map((t) => (t.id === id ? updatedTemplate : t))
      );
    }
    return updatedTemplate;
  };

  const deleteTemplate = async (id: string) => {
    const success = await templateService.deleteTemplate(id);
    if (success) {
      setTemplates((prev) => prev.filter((t) => t.id !== id));
    }
    return success;
  };

  const previewTemplate = async (
    templateId: string,
    sampleVariables?: Record<string, EmailTemplateVariableValue>
  ) => {
    return templateService.previewTemplate(templateId, sampleVariables);
  };

  return {
    templates,
    categories,
    loading,
    loadTemplates,
    createTemplate,
    updateTemplate,
    deleteTemplate,
    previewTemplate,
    templateService,
  };
}
