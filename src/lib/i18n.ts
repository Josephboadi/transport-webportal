import React from "react";

// Language types
export type Language =
  | "en"
  | "es"
  | "fr"
  | "de"
  | "it"
  | "pt"
  | "zh"
  | "ja"
  | "ko"
  | "ar";

// Translation key type
export type TranslationKey = string;

// Translation namespace
export interface TranslationNamespace {
  [key: string]: string | TranslationNamespace;
}

// Translations interface
export interface Translations {
  [language: string]: TranslationNamespace;
}

// Default translations
export const defaultTranslations: Translations = {
  en: {
    common: {
      save: "Save",
      cancel: "Cancel",
      delete: "Delete",
      edit: "Edit",
      create: "Create",
      update: "Update",
      view: "View",
      search: "Search",
      filter: "Filter",
      export: "Export",
      import: "Import",
      loading: "Loading...",
      error: "Error",
      success: "Success",
      warning: "Warning",
      info: "Info",
      yes: "Yes",
      no: "No",
      ok: "OK",
      back: "Back",
      next: "Next",
      previous: "Previous",
      submit: "Submit",
      reset: "Reset",
      clear: "Clear",
      select: "Select",
      all: "All",
      none: "None",
      active: "Active",
      inactive: "Inactive",
      enabled: "Enabled",
      disabled: "Disabled",
      total: "Total",
      page: "Page",
      of: "of",
      results: "results",
      noResults: "No results found",
      retry: "Retry",
      close: "Close",
    },
    navigation: {
      dashboard: "Dashboard",
      users: "Users",
      routes: "Routes",
      trips: "Trips",
      bookings: "Bookings",
      payments: "Payments",
      drivers: "Drivers",
      vehicles: "Vehicles",
      notifications: "Notifications",
      reports: "Reports",
      settings: "Settings",
      profile: "Profile",
      logout: "Logout",
    },
    auth: {
      login: "Login",
      logout: "Logout",
      signIn: "Sign In",
      signOut: "Sign Out",
      register: "Register",
      signUp: "Sign Up",
      forgotPassword: "Forgot Password?",
      resetPassword: "Reset Password",
      changePassword: "Change Password",
      email: "Email",
      password: "Password",
      confirmPassword: "Confirm Password",
      rememberMe: "Remember Me",
      loginFailed: "Login failed",
      invalidCredentials: "Invalid credentials",
      sessionExpired: "Session expired",
      accessDenied: "Access denied",
    },
    user: {
      firstName: "First Name",
      lastName: "Last Name",
      fullName: "Full Name",
      email: "Email",
      phone: "Phone",
      role: "Role",
      status: "Status",
      createdAt: "Created At",
      updatedAt: "Updated At",
      lastLogin: "Last Login",
      profile: "Profile",
      settings: "Settings",
      permissions: "Permissions",
      activity: "Activity",
    },
    route: {
      routeName: "Route Name",
      routeCode: "Route Code",
      startPoint: "Start Point",
      endPoint: "End Point",
      distance: "Distance",
      duration: "Duration",
      basePrice: "Base Price",
      perStopPrice: "Per Stop Price",
      isActive: "Active",
      stops: "Stops",
      schedule: "Schedule",
    },
    trip: {
      tripCode: "Trip Code",
      route: "Route",
      driver: "Driver",
      vehicle: "Vehicle",
      scheduledDate: "Scheduled Date",
      scheduledTime: "Scheduled Time",
      actualTime: "Actual Time",
      status: "Status",
      availableSeats: "Available Seats",
      totalSeats: "Total Seats",
      passengers: "Passengers",
      progress: "Progress",
    },
    booking: {
      bookingCode: "Booking Code",
      user: "User",
      trip: "Trip",
      seats: "Seats",
      passengerCount: "Passenger Count",
      totalPrice: "Total Price",
      status: "Status",
      paymentStatus: "Payment Status",
      pickupLocation: "Pickup Location",
      dropoffLocation: "Dropoff Location",
      specialRequirements: "Special Requirements",
      bookedAt: "Booked At",
      confirmedAt: "Confirmed At",
      cancelledAt: "Cancelled At",
    },
    payment: {
      paymentCode: "Payment Code",
      booking: "Booking",
      amount: "Amount",
      currency: "Currency",
      method: "Payment Method",
      status: "Status",
      transactionId: "Transaction ID",
      paidAt: "Paid At",
      refundedAt: "Refunded At",
      refundAmount: "Refund Amount",
      refundReason: "Refund Reason",
    },
    validation: {
      required: "This field is required",
      email: "Please enter a valid email",
      minLength: "Must be at least {{min}} characters",
      maxLength: "Must be no more than {{max}} characters",
      min: "Must be at least {{min}}",
      max: "Must be no more than {{max}}",
      pattern: "Please enter a valid format",
      match: "Fields must match",
      unique: "This value is already taken",
      url: "Please enter a valid URL",
      phone: "Please enter a valid phone number",
      date: "Please enter a valid date",
      time: "Please enter a valid time",
      number: "Please enter a valid number",
      positive: "Must be a positive number",
      integer: "Must be an integer",
    },
    messages: {
      createSuccess: "{{entity}} created successfully",
      updateSuccess: "{{entity}} updated successfully",
      deleteSuccess: "{{entity}} deleted successfully",
      deleteConfirm: "Are you sure you want to delete this {{entity}}?",
      deleteWarning: "This action cannot be undone",
      saveChanges: "Do you want to save your changes?",
      unsavedChanges: "You have unsaved changes",
      networkError: "Network error. Please try again.",
      serverError: "Server error. Please try again later.",
      notFound: "{{entity}} not found",
      unauthorized: "You are not authorized to perform this action",
      forbidden: "Access forbidden",
      sessionExpired: "Your session has expired. Please login again.",
    },
    dashboard: {
      welcome: "Welcome back, {{name}}!",
      overview: "Overview",
      statistics: "Statistics",
      recentActivity: "Recent Activity",
      quickActions: "Quick Actions",
      totalUsers: "Total Users",
      totalRoutes: "Total Routes",
      totalTrips: "Total Trips",
      totalBookings: "Total Bookings",
      totalRevenue: "Total Revenue",
      activeTrips: "Active Trips",
      pendingBookings: "Pending Bookings",
      todaySchedule: "Today's Schedule",
      weeklyStats: "Weekly Statistics",
      monthlyStats: "Monthly Statistics",
    },
  },
  es: {
    common: {
      save: "Guardar",
      cancel: "Cancelar",
      delete: "Eliminar",
      edit: "Editar",
      create: "Crear",
      update: "Actualizar",
      view: "Ver",
      search: "Buscar",
      filter: "Filtrar",
      export: "Exportar",
      import: "Importar",
      loading: "Cargando...",
      error: "Error",
      success: "Éxito",
      warning: "Advertencia",
      info: "Información",
      yes: "Sí",
      no: "No",
      ok: "OK",
      back: "Atrás",
      next: "Siguiente",
      previous: "Anterior",
      submit: "Enviar",
      reset: "Restablecer",
      clear: "Limpiar",
      select: "Seleccionar",
      all: "Todos",
      none: "Ninguno",
      active: "Activo",
      inactive: "Inactivo",
      enabled: "Habilitado",
      disabled: "Deshabilitado",
      total: "Total",
      page: "Página",
      of: "de",
      results: "resultados",
      noResults: "No se encontraron resultados",
      retry: "Reintentar",
      close: "Cerrar",
    },
    // Add more Spanish translations as needed
  },
  fr: {
    common: {
      save: "Enregistrer",
      cancel: "Annuler",
      delete: "Supprimer",
      edit: "Modifier",
      create: "Créer",
      update: "Mettre à jour",
      view: "Voir",
      search: "Rechercher",
      filter: "Filtrer",
      export: "Exporter",
      import: "Importer",
      loading: "Chargement...",
      error: "Erreur",
      success: "Succès",
      warning: "Avertissement",
      info: "Informations",
      yes: "Oui",
      no: "Non",
      ok: "OK",
      back: "Retour",
      next: "Suivant",
      previous: "Précédent",
      submit: "Soumettre",
      reset: "Réinitialiser",
      clear: "Effacer",
      select: "Sélectionner",
      all: "Tous",
      none: "Aucun",
      active: "Actif",
      inactive: "Inactif",
      enabled: "Activé",
      disabled: "Désactivé",
      total: "Total",
      page: "Page",
      of: "de",
      results: "résultats",
      noResults: "Aucun résultat trouvé",
      retry: "Réessayer",
      close: "Fermer",
    },
    // Add more French translations as needed
  },
};

// Internationalization service
export class I18nService {
  private currentLanguage: Language = "en";
  private translations: Translations = defaultTranslations;
  private listeners: Set<(language: Language) => void> = new Set();

  constructor(initialLanguage: Language = "en") {
    this.currentLanguage = initialLanguage;
    this.loadFromStorage();
  }

  // Get current language
  getCurrentLanguage(): Language {
    return this.currentLanguage;
  }

  // Set current language
  setLanguage(language: Language): void {
    this.currentLanguage = language;
    this.saveToStorage();
    this.notifyListeners();
  }

  // Get translation
  t(key: string, params?: Record<string, string | number>): string {
    const keys = key.split(".");
    let translation: string | TranslationNamespace =
      this.translations[this.currentLanguage];

    for (const k of keys) {
      if (translation && typeof translation === "object" && k in translation) {
        translation = translation[k];
      } else {
        // Fallback to English if translation not found
        translation = this.translations.en;
        for (const fallbackKey of keys) {
          if (
            translation &&
            typeof translation === "object" &&
            fallbackKey in translation
          ) {
            translation = translation[fallbackKey];
          } else {
            return key; // Return key if no translation found
          }
        }
        break;
      }
    }

    if (typeof translation !== "string") {
      return key;
    }

    // Replace parameters
    if (params) {
      return translation.replace(/\{\{(\w+)\}\}/g, (match, param) => {
        return String(params[param] || match);
      });
    }

    return translation;
  }

  // Add translations
  addTranslations(
    language: Language,
    translations: TranslationNamespace
  ): void {
    if (!this.translations[language]) {
      this.translations[language] = {};
    }
    this.translations[language] = {
      ...this.translations[language],
      ...translations,
    };
  }

  // Get available languages
  getAvailableLanguages(): Language[] {
    return Object.keys(this.translations) as Language[];
  }

  // Subscribe to language changes
  subscribe(listener: (language: Language) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  // Format date
  formatDate(
    date: Date | string,
    options?: Intl.DateTimeFormatOptions
  ): string {
    const d = typeof date === "string" ? new Date(date) : date;
    return d.toLocaleDateString(this.currentLanguage, options);
  }

  // Format number
  formatNumber(number: number, options?: Intl.NumberFormatOptions): string {
    return number.toLocaleString(this.currentLanguage, options);
  }

  // Format currency
  formatCurrency(amount: number, currency: string = "USD"): string {
    return amount.toLocaleString(this.currentLanguage, {
      style: "currency",
      currency,
    });
  }

  // Format relative time
  formatRelativeTime(date: Date | string): string {
    const d = typeof date === "string" ? new Date(date) : date;
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffSeconds = Math.floor(diffMs / 1000);
    const diffMinutes = Math.floor(diffSeconds / 60);
    const diffHours = Math.floor(diffMinutes / 60);
    const diffDays = Math.floor(diffHours / 24);

    const rtf = new Intl.RelativeTimeFormat(this.currentLanguage, {
      numeric: "auto",
    });

    if (diffDays > 0) {
      return rtf.format(-diffDays, "day");
    } else if (diffHours > 0) {
      return rtf.format(-diffHours, "hour");
    } else if (diffMinutes > 0) {
      return rtf.format(-diffMinutes, "minute");
    } else {
      return rtf.format(-diffSeconds, "second");
    }
  }

  // Private methods
  private saveToStorage(): void {
    if (typeof window !== "undefined") {
      localStorage.setItem("language", this.currentLanguage);
    }
  }

  private loadFromStorage(): void {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("language") as Language;
      if (saved && this.translations[saved]) {
        this.currentLanguage = saved;
      }
    }
  }

  private notifyListeners(): void {
    this.listeners.forEach((listener) => listener(this.currentLanguage));
  }
}

// React hook for internationalization
export function useI18n() {
  const [i18n] = React.useState(() => new I18nService());
  const [language, setLanguage] = React.useState<Language>(
    i18n.getCurrentLanguage()
  );

  React.useEffect(() => {
    const unsubscribe = i18n.subscribe((lang) => {
      setLanguage(lang);
    });
    return unsubscribe;
  }, [i18n]);

  return {
    t: (key: string, params?: Record<string, string | number>) =>
      i18n.t(key, params),
    language,
    setLanguage: (lang: Language) => i18n.setLanguage(lang),
    availableLanguages: i18n.getAvailableLanguages(),
    formatDate: (date: Date | string, options?: Intl.DateTimeFormatOptions) =>
      i18n.formatDate(date, options),
    formatNumber: (number: number, options?: Intl.NumberFormatOptions) =>
      i18n.formatNumber(number, options),
    formatCurrency: (amount: number, currency?: string) =>
      i18n.formatCurrency(amount, currency),
    formatRelativeTime: (date: Date | string) => i18n.formatRelativeTime(date),
  };
}

// Translation component moved to separate component file
// Higher-order component for translations moved to separate component file

// Create i18n service instance
export function createI18nService(
  initialLanguage: Language = "en"
): I18nService {
  return new I18nService(initialLanguage);
}

// Language detector
export function detectLanguage(): Language {
  if (typeof window === "undefined") return "en";

  // Check localStorage first
  const saved = localStorage.getItem("language") as Language;
  if (saved) return saved;

  // Check browser language
  const browserLang = navigator.language.split("-")[0] as Language;
  if (
    ["en", "es", "fr", "de", "it", "pt", "zh", "ja", "ko", "ar"].includes(
      browserLang
    )
  ) {
    return browserLang;
  }

  return "en";
}

// Language switcher component moved to separate component file
