import React, { useEffect, useState } from "react";

// Theme customization types and interfaces
export interface ThemeColor {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  surface: string;
  text: string;
  textSecondary: string;
  border: string;
  error: string;
  warning: string;
  success: string;
  info: string;
}

export interface ThemeTypography {
  fontFamily: string;
  fontSize: {
    xs: string;
    sm: string;
    base: string;
    lg: string;
    xl: string;
    "2xl": string;
    "3xl": string;
    "4xl": string;
  };
  fontWeight: {
    light: number;
    normal: number;
    medium: number;
    semibold: number;
    bold: number;
  };
  lineHeight: {
    tight: number;
    normal: number;
    relaxed: number;
  };
}

export interface ThemeSpacing {
  xs: string;
  sm: string;
  md: string;
  lg: string;
  xl: string;
  "2xl": string;
  "3xl": string;
}

export interface ThemeBorderRadius {
  none: string;
  sm: string;
  md: string;
  lg: string;
  xl: string;
  full: string;
}

export interface ThemeShadow {
  sm: string;
  md: string;
  lg: string;
  xl: string;
}

export interface CustomTheme {
  id: string;
  name: string;
  description: string;
  colors: ThemeColor;
  typography: ThemeTypography;
  spacing: ThemeSpacing;
  borderRadius: ThemeBorderRadius;
  shadow: ThemeShadow;
  isDefault: boolean;
  isActive: boolean;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ThemePreset {
  id: string;
  name: string;
  description: string;
  colors: Partial<ThemeColor>;
  typography?: Partial<ThemeTypography>;
  preview: string;
}

// Default theme
export const DEFAULT_THEME: Omit<
  CustomTheme,
  "id" | "createdBy" | "createdAt" | "updatedAt"
> = {
  name: "Default Light",
  description: "Clean and modern light theme",
  colors: {
    primary: "#3b82f6",
    secondary: "#64748b",
    accent: "#f59e0b",
    background: "#ffffff",
    surface: "#f8fafc",
    text: "#1e293b",
    textSecondary: "#64748b",
    border: "#e2e8f0",
    error: "#ef4444",
    warning: "#f59e0b",
    success: "#10b981",
    info: "#06b6d4",
  },
  typography: {
    fontFamily: "Inter, system-ui, sans-serif",
    fontSize: {
      xs: "0.75rem",
      sm: "0.875rem",
      base: "1rem",
      lg: "1.125rem",
      xl: "1.25rem",
      "2xl": "1.5rem",
      "3xl": "1.875rem",
      "4xl": "2.25rem",
    },
    fontWeight: {
      light: 300,
      normal: 400,
      medium: 500,
      semibold: 600,
      bold: 700,
    },
    lineHeight: {
      tight: 1.25,
      normal: 1.5,
      relaxed: 1.75,
    },
  },
  spacing: {
    xs: "0.25rem",
    sm: "0.5rem",
    md: "1rem",
    lg: "1.5rem",
    xl: "2rem",
    "2xl": "3rem",
    "3xl": "4rem",
  },
  borderRadius: {
    none: "0",
    sm: "0.125rem",
    md: "0.375rem",
    lg: "0.5rem",
    xl: "0.75rem",
    full: "9999px",
  },
  shadow: {
    sm: "0 1px 2px 0 rgb(0 0 0 / 0.05)",
    md: "0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)",
    lg: "0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)",
    xl: "0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)",
  },
  isDefault: true,
  isActive: true,
};

// Dark theme
export const DARK_THEME: Omit<
  CustomTheme,
  "id" | "createdBy" | "createdAt" | "updatedAt"
> = {
  name: "Dark Mode",
  description: "Dark theme for low-light environments",
  colors: {
    primary: "#60a5fa",
    secondary: "#94a3b8",
    accent: "#fbbf24",
    background: "#0f172a",
    surface: "#1e293b",
    text: "#f1f5f9",
    textSecondary: "#94a3b8",
    border: "#334155",
    error: "#f87171",
    warning: "#fbbf24",
    success: "#34d399",
    info: "#22d3ee",
  },
  typography: {
    fontFamily: "Inter, system-ui, sans-serif",
    fontSize: {
      xs: "0.75rem",
      sm: "0.875rem",
      base: "1rem",
      lg: "1.125rem",
      xl: "1.25rem",
      "2xl": "1.5rem",
      "3xl": "1.875rem",
      "4xl": "2.25rem",
    },
    fontWeight: {
      light: 300,
      normal: 400,
      medium: 500,
      semibold: 600,
      bold: 700,
    },
    lineHeight: {
      tight: 1.25,
      normal: 1.5,
      relaxed: 1.75,
    },
  },
  spacing: {
    xs: "0.25rem",
    sm: "0.5rem",
    md: "1rem",
    lg: "1.5rem",
    xl: "2rem",
    "2xl": "3rem",
    "3xl": "4rem",
  },
  borderRadius: {
    none: "0",
    sm: "0.125rem",
    md: "0.375rem",
    lg: "0.5rem",
    xl: "0.75rem",
    full: "9999px",
  },
  shadow: {
    sm: "0 1px 2px 0 rgb(0 0 0 / 0.3)",
    md: "0 4px 6px -1px rgb(0 0 0 / 0.3), 0 2px 4px -2px rgb(0 0 0 / 0.3)",
    lg: "0 10px 15px -3px rgb(0 0 0 / 0.3), 0 4px 6px -4px rgb(0 0 0 / 0.3)",
    xl: "0 20px 25px -5px rgb(0 0 0 / 0.3), 0 8px 10px -6px rgb(0 0 0 / 0.3)",
  },
  isDefault: false,
  isActive: false,
};

// Theme presets
export const THEME_PRESETS: ThemePreset[] = [
  {
    id: "ocean",
    name: "Ocean Blue",
    description: "Calming blue color scheme",
    colors: {
      primary: "#0ea5e9",
      secondary: "#64748b",
      accent: "#06b6d4",
      background: "#f0f9ff",
      surface: "#e0f2fe",
    },
    preview: "linear-gradient(135deg, #0ea5e9, #06b6d4)",
  },
  {
    id: "forest",
    name: "Forest Green",
    description: "Natural green color scheme",
    colors: {
      primary: "#10b981",
      secondary: "#64748b",
      accent: "#059669",
      background: "#f0fdf4",
      surface: "#dcfce7",
    },
    preview: "linear-gradient(135deg, #10b981, #059669)",
  },
  {
    id: "sunset",
    name: "Sunset Orange",
    description: "Warm orange color scheme",
    colors: {
      primary: "#f97316",
      secondary: "#64748b",
      accent: "#ea580c",
      background: "#fff7ed",
      surface: "#fed7aa",
    },
    preview: "linear-gradient(135deg, #f97316, #ea580c)",
  },
  {
    id: "purple",
    name: "Royal Purple",
    description: "Elegant purple color scheme",
    colors: {
      primary: "#8b5cf6",
      secondary: "#64748b",
      accent: "#7c3aed",
      background: "#faf5ff",
      surface: "#ede9fe",
    },
    preview: "linear-gradient(135deg, #8b5cf6, #7c3aed)",
  },
  {
    id: "rose",
    name: "Rose Pink",
    description: "Soft pink color scheme",
    colors: {
      primary: "#f43f5e",
      secondary: "#64748b",
      accent: "#e11d48",
      background: "#fff1f2",
      surface: "#ffe4e6",
    },
    preview: "linear-gradient(135deg, #f43f5e, #e11d48)",
  },
];

// Theme customization service
export class ThemeCustomizationService {
  private themes: Map<string, CustomTheme> = new Map();
  private activeThemeId: string | null = null;
  private eventListeners: Array<(theme: CustomTheme) => void> = [];

  constructor() {
    this.initializeDefaultThemes();
    this.loadActiveTheme();
  }

  private initializeDefaultThemes() {
    const defaultTheme: CustomTheme = {
      ...DEFAULT_THEME,
      id: "default-light",
      createdBy: "system",
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const darkTheme: CustomTheme = {
      ...DARK_THEME,
      id: "dark-mode",
      createdBy: "system",
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.themes.set(defaultTheme.id, defaultTheme);
    this.themes.set(darkTheme.id, darkTheme);
  }

  private loadActiveTheme() {
    const saved = localStorage.getItem("active-theme");
    if (saved && this.themes.has(saved)) {
      this.activeThemeId = saved;
    } else {
      this.activeThemeId = "default-light";
    }
    this.applyTheme(this.activeThemeId);
  }

  // Theme management
  async createTheme(
    theme: Omit<CustomTheme, "id" | "createdBy" | "createdAt" | "updatedAt">
  ): Promise<CustomTheme> {
    const newTheme: CustomTheme = {
      ...theme,
      id: this.generateId(),
      createdBy: "current-user",
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.themes.set(newTheme.id, newTheme);
    this.saveThemes();
    return newTheme;
  }

  async updateTheme(
    id: string,
    updates: Partial<CustomTheme>
  ): Promise<CustomTheme | null> {
    const theme = this.themes.get(id);
    if (!theme) return null;

    const updatedTheme: CustomTheme = {
      ...theme,
      ...updates,
      updatedAt: new Date(),
    };

    this.themes.set(id, updatedTheme);
    this.saveThemes();

    // If this is the active theme, reapply it
    if (this.activeThemeId === id) {
      this.applyTheme(id);
    }

    return updatedTheme;
  }

  async deleteTheme(id: string): Promise<boolean> {
    const theme = this.themes.get(id);
    if (!theme || theme.isDefault) return false;

    const success = this.themes.delete(id);
    if (success) {
      this.saveThemes();

      // If this was the active theme, switch to default
      if (this.activeThemeId === id) {
        this.setActiveTheme("default-light");
      }
    }

    return success;
  }

  async getTheme(id: string): Promise<CustomTheme | null> {
    return this.themes.get(id) || null;
  }

  async getThemes(): Promise<CustomTheme[]> {
    return Array.from(this.themes.values());
  }

  async setActiveTheme(id: string): Promise<boolean> {
    const theme = this.themes.get(id);
    if (!theme) return false;

    this.activeThemeId = id;
    localStorage.setItem("active-theme", id);
    this.applyTheme(id);
    this.saveThemes();

    return true;
  }

  async getActiveTheme(): Promise<CustomTheme | null> {
    return this.activeThemeId
      ? this.themes.get(this.activeThemeId) || null
      : null;
  }

  // Theme application
  private applyTheme(themeId: string): void {
    const theme = this.themes.get(themeId);
    if (!theme) return;

    const root = document.documentElement;

    // Apply CSS custom properties
    Object.entries(theme.colors).forEach(([key, value]) => {
      root.style.setProperty(`--color-${key}`, value);
    });

    Object.entries(theme.typography.fontSize).forEach(([key, value]) => {
      root.style.setProperty(`--font-size-${key}`, value);
    });

    Object.entries(theme.typography.fontWeight).forEach(([key, value]) => {
      root.style.setProperty(`--font-weight-${key}`, value.toString());
    });

    Object.entries(theme.spacing).forEach(([key, value]) => {
      root.style.setProperty(`--spacing-${key}`, value);
    });

    Object.entries(theme.borderRadius).forEach(([key, value]) => {
      root.style.setProperty(`--radius-${key}`, value);
    });

    Object.entries(theme.shadow).forEach(([key, value]) => {
      root.style.setProperty(`--shadow-${key}`, value);
    });

    root.style.setProperty("--font-family", theme.typography.fontFamily);

    // Notify listeners
    this.eventListeners.forEach((callback) => callback(theme));
  }

  // Theme presets
  async applyPreset(
    presetId: string,
    baseThemeId: string = "default-light"
  ): Promise<CustomTheme | null> {
    const preset = THEME_PRESETS.find((p) => p.id === presetId);
    const baseTheme = this.themes.get(baseThemeId);

    if (!preset || !baseTheme) return null;

    const newTheme: CustomTheme = {
      ...baseTheme,
      id: this.generateId(),
      name: preset.name,
      description: preset.description,
      colors: {
        ...baseTheme.colors,
        ...preset.colors,
      },
      typography: preset.typography
        ? {
            ...baseTheme.typography,
            ...preset.typography,
          }
        : baseTheme.typography,
      isDefault: false,
      isActive: false,
      createdBy: "current-user",
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.themes.set(newTheme.id, newTheme);
    this.saveThemes();
    return newTheme;
  }

  // Export/Import themes
  async exportTheme(id: string): Promise<string | null> {
    const theme = this.themes.get(id);
    if (!theme) return null;

    return JSON.stringify(theme, null, 2);
  }

  async importTheme(themeJson: string): Promise<CustomTheme | null> {
    try {
      const themeData = JSON.parse(themeJson);

      // Validate theme structure
      if (!this.validateTheme(themeData)) {
        throw new Error("Invalid theme structure");
      }

      const newTheme: CustomTheme = {
        ...themeData,
        id: this.generateId(),
        isDefault: false,
        isActive: false,
        createdBy: "current-user",
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      this.themes.set(newTheme.id, newTheme);
      this.saveThemes();
      return newTheme;
    } catch (error) {
      console.error("Failed to import theme:", error);
      return null;
    }
  }

  private validateTheme(theme: unknown): boolean {
    if (!theme || typeof theme !== "object") return false;
    const t = theme as Record<string, unknown>;
    return (
      typeof t.name === "string" &&
      typeof t.colors === "object" &&
      t.colors !== null &&
      typeof (t.colors as Record<string, unknown>).primary === "string" &&
      typeof (t.colors as Record<string, unknown>).background === "string" &&
      typeof (t.colors as Record<string, unknown>).text === "string"
    );
  }

  // Event listeners
  subscribe(callback: (theme: CustomTheme) => void): () => void {
    this.eventListeners.push(callback);

    return () => {
      const index = this.eventListeners.indexOf(callback);
      if (index > -1) {
        this.eventListeners.splice(index, 1);
      }
    };
  }

  // Utility methods
  private saveThemes(): void {
    const themes = Array.from(this.themes.values());
    localStorage.setItem("custom-themes", JSON.stringify(themes));
  }

  private loadThemes(): void {
    const saved = localStorage.getItem("custom-themes");
    if (saved) {
      try {
        const themes = JSON.parse(saved);
        themes.forEach((theme: CustomTheme) => {
          this.themes.set(theme.id, theme);
        });
      } catch (error) {
        console.error("Failed to load themes:", error);
      }
    }
  }

  private generateId(): string {
    return `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // Color utilities
  generateColorPalette(baseColor: string): ThemeColor {
    // This would implement color palette generation
    // For now, return a basic palette
    return {
      primary: baseColor,
      secondary: this.adjustColor(baseColor, -20),
      accent: this.adjustColor(baseColor, 20),
      background: "#ffffff",
      surface: "#f8fafc",
      text: "#1e293b",
      textSecondary: "#64748b",
      border: "#e2e8f0",
      error: "#ef4444",
      warning: "#f59e0b",
      success: "#10b981",
      info: "#06b6d4",
    };
  }

  private adjustColor(color: string, amount: number): string {
    // Simple color adjustment (would use a proper color library in production)
    const num = parseInt(color.replace("#", ""), 16);
    const r = Math.min(255, Math.max(0, (num >> 16) + amount));
    const g = Math.min(255, Math.max(0, ((num >> 8) & 0x00ff) + amount));
    const b = Math.min(255, Math.max(0, (num & 0x0000ff) + amount));
    return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, "0")}`;
  }

  // Get theme presets
  getPresets(): ThemePreset[] {
    return THEME_PRESETS;
  }
}

// React hook for theme customization
export function useThemeCustomization() {
  const [service] = useState(() => new ThemeCustomizationService());
  const [themes, setThemes] = useState<CustomTheme[]>([]);
  const [activeTheme, setActiveTheme] = useState<CustomTheme | null>(null);
  const [loading, setLoading] = useState(false);

  const loadThemes = async () => {
    setLoading(true);
    try {
      const themeList = await service.getThemes();
      setThemes(themeList);

      const currentTheme = await service.getActiveTheme();
      setActiveTheme(currentTheme);
    } catch (error) {
      console.error("Failed to load themes:", error);
    } finally {
      setLoading(false);
    }
  };

  const createTheme = async (
    theme: Omit<CustomTheme, "id" | "createdBy" | "createdAt" | "updatedAt">
  ) => {
    const newTheme = await service.createTheme(theme);
    setThemes((prev) => [...prev, newTheme]);
    return newTheme;
  };

  const updateTheme = async (id: string, updates: Partial<CustomTheme>) => {
    const updatedTheme = await service.updateTheme(id, updates);
    if (updatedTheme) {
      setThemes((prev) => prev.map((t) => (t.id === id ? updatedTheme : t)));
      if (activeTheme?.id === id) {
        setActiveTheme(updatedTheme);
      }
    }
    return updatedTheme;
  };

  const deleteTheme = async (id: string) => {
    const success = await service.deleteTheme(id);
    if (success) {
      setThemes((prev) => prev.filter((t) => t.id !== id));
      if (activeTheme?.id === id) {
        const defaultTheme = await service.getTheme("default-light");
        setActiveTheme(defaultTheme);
      }
    }
    return success;
  };

  const setActiveThemeId = async (id: string) => {
    const success = await service.setActiveTheme(id);
    if (success) {
      const theme = await service.getTheme(id);
      setActiveTheme(theme || null);
    }
    return success;
  };

  const applyPreset = async (presetId: string, baseThemeId?: string) => {
    const newTheme = await service.applyPreset(presetId, baseThemeId);
    if (newTheme) {
      setThemes((prev) => [...prev, newTheme]);
    }
    return newTheme;
  };

  const exportTheme = async (id: string) => {
    return service.exportTheme(id);
  };

  const importTheme = async (themeJson: string) => {
    const newTheme = await service.importTheme(themeJson);
    if (newTheme) {
      setThemes((prev) => [...prev, newTheme]);
    }
    return newTheme;
  };

  useEffect(() => {
    loadThemes();

    // Subscribe to theme changes
    const unsubscribe = service.subscribe((theme) => {
      setActiveTheme(theme);
    });

    return unsubscribe;
  }, []);

  return {
    themes,
    activeTheme,
    loading,
    loadThemes,
    createTheme,
    updateTheme,
    deleteTheme,
    setActiveTheme: setActiveThemeId,
    applyPreset,
    exportTheme,
    importTheme,
    getPresets: () => service.getPresets(),
    service,
  };
}

// React component for theme selector
export function ThemeSelector({
  onThemeSelect,
}: {
  onThemeSelect?: (theme: CustomTheme) => void;
}) {
  const { themes, activeTheme, setActiveTheme, loading } =
    useThemeCustomization();

  const handleThemeSelect = async (themeId: string) => {
    await setActiveTheme(themeId);
    const theme = themes.find((t) => t.id === themeId);
    if (theme && onThemeSelect) {
      onThemeSelect(theme);
    }
  };

  if (loading) {
    return React.createElement(
      "div",
      { className: "p-4" },
      "Loading themes..."
    );
  }

  return React.createElement(
    "div",
    {
      className: "space-y-4",
    },
    [
      React.createElement(
        "h3",
        { key: "title", className: "text-lg font-medium" },
        "Select Theme"
      ),
      React.createElement(
        "div",
        {
          key: "themes",
          className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4",
        },
        themes.map((theme) =>
          React.createElement(
            "div",
            {
              key: theme.id,
              className: `border rounded-lg p-4 cursor-pointer transition-all ${
                activeTheme?.id === theme.id
                  ? "border-blue-500 ring-2 ring-blue-500"
                  : "border-gray-200 hover:border-gray-300"
              }`,
              onClick: () => handleThemeSelect(theme.id),
            },
            [
              React.createElement("div", {
                key: "preview",
                className: "w-full h-20 rounded mb-3",
                style: {
                  background: `linear-gradient(135deg, ${theme.colors.primary}, ${theme.colors.secondary})`,
                },
              }),
              React.createElement(
                "h4",
                { key: "name", className: "font-medium" },
                theme.name
              ),
              React.createElement(
                "p",
                { key: "description", className: "text-sm text-gray-600" },
                theme.description
              ),
              theme.isDefault
                ? React.createElement(
                    "span",
                    {
                      key: "badge",
                      className:
                        "inline-block px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded mt-2",
                    },
                    "Default"
                  )
                : null,
            ]
          )
        )
      ),
    ]
  );
}

// React component for theme editor
export function ThemeEditor({
  theme,
  onSave,
  onCancel,
}: {
  theme: CustomTheme;
  onSave: (theme: CustomTheme) => void;
  onCancel: () => void;
}) {
  const [editedTheme, setEditedTheme] = useState(theme);
  const [activeTab, setActiveTab] = useState("colors");

  const handleColorChange = (colorKey: keyof ThemeColor, value: string) => {
    setEditedTheme((prev) => ({
      ...prev,
      colors: {
        ...prev.colors,
        [colorKey]: value,
      },
    }));
  };

  const handleTypographyChange = (key: string, value: string | number) => {
    setEditedTheme((prev) => ({
      ...prev,
      typography: {
        ...prev.typography,
        [key]: value,
      },
    }));
  };

  const handleSave = () => {
    onSave(editedTheme);
  };

  return React.createElement(
    "div",
    {
      className: "space-y-6",
    },
    [
      React.createElement(
        "div",
        { key: "header", className: "flex justify-between items-center" },
        [
          React.createElement(
            "h3",
            { key: "title", className: "text-lg font-medium" },
            "Edit Theme"
          ),
          React.createElement(
            "div",
            { key: "actions", className: "space-x-2" },
            [
              React.createElement(
                "button",
                {
                  key: "cancel",
                  onClick: onCancel,
                  className:
                    "px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50",
                },
                "Cancel"
              ),
              React.createElement(
                "button",
                {
                  key: "save",
                  onClick: handleSave,
                  className:
                    "px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700",
                },
                "Save"
              ),
            ]
          ),
        ]
      ),

      React.createElement("div", { key: "tabs", className: "border-b" }, [
        React.createElement("nav", { className: "flex space-x-8" }, [
          React.createElement(
            "button",
            {
              key: "colors",
              onClick: () => setActiveTab("colors"),
              className: `py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === "colors"
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`,
            },
            "Colors"
          ),
          React.createElement(
            "button",
            {
              key: "typography",
              onClick: () => setActiveTab("typography"),
              className: `py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === "typography"
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`,
            },
            "Typography"
          ),
        ]),
      ]),

      activeTab === "colors"
        ? React.createElement(
            "div",
            {
              key: "colors-panel",
              className: "grid grid-cols-1 md:grid-cols-2 gap-6",
            },
            Object.entries(editedTheme.colors).map(([key, value]) =>
              React.createElement("div", { key: key }, [
                React.createElement(
                  "label",
                  {
                    key: "label",
                    className: "block text-sm font-medium text-gray-700 mb-2",
                  },
                  key.charAt(0).toUpperCase() +
                    key.slice(1).replace(/([A-Z])/g, " $1")
                ),
                React.createElement(
                  "div",
                  {
                    key: "input-group",
                    className: "flex items-center space-x-2",
                  },
                  [
                    React.createElement("input", {
                      key: "color-input",
                      type: "color",
                      value: value,
                      onChange: (e) =>
                        handleColorChange(
                          key as keyof ThemeColor,
                          (e.target as HTMLInputElement).value
                        ),
                      className:
                        "h-10 w-20 border border-gray-300 rounded cursor-pointer",
                    }),
                    React.createElement("input", {
                      key: "text-input",
                      type: "text",
                      value: value,
                      onChange: (e) =>
                        handleColorChange(
                          key as keyof ThemeColor,
                          (e.target as HTMLInputElement).value
                        ),
                      className:
                        "flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500",
                    }),
                  ]
                ),
              ])
            )
          )
        : null,

      activeTab === "typography"
        ? React.createElement(
            "div",
            {
              key: "typography-panel",
              className: "space-y-6",
            },
            [
              React.createElement("div", { key: "font-family" }, [
                React.createElement(
                  "label",
                  {
                    key: "label",
                    className: "block text-sm font-medium text-gray-700 mb-2",
                  },
                  "Font Family"
                ),
                React.createElement("input", {
                  key: "input",
                  type: "text",
                  value: editedTheme.typography.fontFamily,
                  onChange: (e) =>
                    handleTypographyChange(
                      "fontFamily",
                      (e.target as HTMLInputElement).value
                    ),
                  className:
                    "w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500",
                }),
              ]),

              React.createElement(
                "div",
                {
                  key: "font-sizes",
                  className: "grid grid-cols-1 md:grid-cols-2 gap-4",
                },
                Object.entries(editedTheme.typography.fontSize).map(
                  ([key, value]) =>
                    React.createElement("div", { key: key }, [
                      React.createElement(
                        "label",
                        {
                          key: "label",
                          className:
                            "block text-sm font-medium text-gray-700 mb-2",
                        },
                        `Font Size ${key}`
                      ),
                      React.createElement("input", {
                        key: "input",
                        type: "text",
                        value: value,
                        onChange: (e) =>
                          handleTypographyChange(
                            `fontSize.${key}`,
                            (e.target as HTMLInputElement).value
                          ),
                        className:
                          "w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500",
                      }),
                    ])
                )
              ),
            ]
          )
        : null,
    ]
  );
}
