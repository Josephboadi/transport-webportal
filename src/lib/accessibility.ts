import React from "react";

// Accessibility types
export interface AriaAttributes {
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
  "aria-expanded"?: boolean;
  "aria-selected"?: boolean;
  "aria-checked"?: boolean;
  "aria-disabled"?: boolean;
  "aria-required"?: boolean;
  "aria-invalid"?: boolean;
  "aria-pressed"?: boolean;
  "aria-hidden"?: boolean;
  "aria-live"?: "off" | "polite" | "assertive";
  "aria-atomic"?: boolean;
  "aria-busy"?: boolean;
  "aria-relevant"?: string;
  "aria-dropeffect"?: string;
  "aria-grabbed"?: boolean;
  "aria-activedescendant"?: string;
  "aria-colcount"?: number;
  "aria-colindex"?: number;
  "aria-colspan"?: number;
  "aria-controls"?: string;
  "aria-owns"?: string;
  "aria-posinset"?: number;
  "aria-rowcount"?: number;
  "aria-rowindex"?: number;
  "aria-rowspan"?: number;
  "aria-setsize"?: number;
  "aria-sort"?: "none" | "ascending" | "descending" | "other";
  "aria-valuemax"?: number;
  "aria-valuemin"?: number;
  "aria-valuenow"?: number;
  "aria-valuetext"?: string;
}

export interface KeyboardNavigation {
  onEnter?: () => void;
  onSpace?: () => void;
  onEscape?: () => void;
  onArrowUp?: () => void;
  onArrowDown?: () => void;
  onArrowLeft?: () => void;
  onArrowRight?: () => void;
  onTab?: () => void;
  onShiftTab?: () => void;
  onHome?: () => void;
  onEnd?: () => void;
  onPageUp?: () => void;
  onPageDown?: () => void;
}

export interface FocusManagement {
  autoFocus?: boolean;
  restoreFocus?: boolean;
  trapFocus?: boolean;
  initialFocus?: string | HTMLElement;
  finalFocus?: string | HTMLElement;
}

// Accessibility service
export class AccessibilityService {
  // Generate unique IDs for accessibility
  static generateId(prefix: string = "acc"): string {
    return `${prefix}-${Math.random().toString(36).substr(2, 9)}`;
  }

  // Announce messages to screen readers
  static announce(
    message: string,
    priority: "polite" | "assertive" = "polite"
  ): void {
    const announcement = document.createElement("div");
    announcement.setAttribute("aria-live", priority);
    announcement.setAttribute("aria-atomic", "true");
    announcement.style.position = "absolute";
    announcement.style.left = "-10000px";
    announcement.style.width = "1px";
    announcement.style.height = "1px";
    announcement.style.overflow = "hidden";

    document.body.appendChild(announcement);
    announcement.textContent = message;

    setTimeout(() => {
      document.body.removeChild(announcement);
    }, 1000);
  }

  // Set focus to element
  static setFocus(element: HTMLElement | string): boolean {
    const el =
      typeof element === "string" ? document.getElementById(element) : element;

    if (el && typeof el.focus === "function") {
      el.focus();
      return true;
    }

    return false;
  }

  // Get focusable elements within a container
  static getFocusableElements(container: HTMLElement): HTMLElement[] {
    const focusableSelectors = [
      "button:not([disabled])",
      "input:not([disabled])",
      "select:not([disabled])",
      "textarea:not([disabled])",
      "a[href]",
      "area[href]",
      '[tabindex]:not([tabindex="-1"])',
      '[contenteditable="true"]',
      "iframe",
      "object",
      "embed",
      "summary",
      "audio[controls]",
      "video[controls]",
    ].join(", ");

    return Array.from(
      container.querySelectorAll(focusableSelectors)
    ) as HTMLElement[];
  }

  // Trap focus within a container
  static trapFocus(container: HTMLElement): () => void {
    const focusableElements = this.getFocusableElements(container);
    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Tab") {
        if (event.shiftKey) {
          if (document.activeElement === firstElement) {
            event.preventDefault();
            lastElement?.focus();
          }
        } else {
          if (document.activeElement === lastElement) {
            event.preventDefault();
            firstElement?.focus();
          }
        }
      }
    };

    container.addEventListener("keydown", handleKeyDown);
    firstElement?.focus();

    return () => {
      container.removeEventListener("keydown", handleKeyDown);
    };
  }

  // Check if element is visible
  static isVisible(element: HTMLElement): boolean {
    return !!(
      element.offsetWidth ||
      element.offsetHeight ||
      element.getClientRects().length
    );
  }

  // Get color contrast ratio
  static getColorContrast(color1: string, color2: string): number {
    const getLuminance = (color: string): number => {
      const rgb = this.hexToRgb(color);
      const [r, g, b] = [rgb.r, rgb.g, rgb.b].map((val) => {
        val = val / 255;
        return val <= 0.03928
          ? val / 12.92
          : Math.pow((val + 0.055) / 1.055, 2.4);
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };

    const lum1 = getLuminance(color1);
    const lum2 = getLuminance(color2);

    const brightest = Math.max(lum1, lum2);
    const darkest = Math.min(lum1, lum2);

    return (brightest + 0.05) / (darkest + 0.05);
  }

  // Convert hex to RGB
  static hexToRgb(hex: string): { r: number; g: number; b: number } {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result
      ? {
          r: parseInt(result[1], 16),
          g: parseInt(result[2], 16),
          b: parseInt(result[3], 16),
        }
      : { r: 0, g: 0, b: 0 };
  }

  // Check WCAG compliance
  static checkWCAGCompliance(
    foreground: string,
    background: string
  ): {
    aa: boolean;
    aaa: boolean;
    contrast: number;
  } {
    const contrast = this.getColorContrast(foreground, background);

    return {
      aa: contrast >= 4.5,
      aaa: contrast >= 7,
      contrast,
    };
  }

  // Validate ARIA attributes
  static validateAriaAttributes(element: HTMLElement): string[] {
    const errors: string[] = [];
    const attributes = element.attributes;

    // Check for invalid aria attributes
    for (let i = 0; i < attributes.length; i++) {
      const attr = attributes[i];
      if (attr.name.startsWith("aria-")) {
        // Check for common aria attribute issues
        if (attr.name === "aria-label" && !attr.value) {
          errors.push("aria-label cannot be empty");
        }
        if (
          attr.name === "aria-required" &&
          attr.value !== "true" &&
          attr.value !== "false"
        ) {
          errors.push('aria-required must be "true" or "false"');
        }
        if (
          attr.name === "aria-expanded" &&
          attr.value !== "true" &&
          attr.value !== "false"
        ) {
          errors.push('aria-expanded must be "true" or "false"');
        }
      }
    }

    return errors;
  }

  // Check keyboard accessibility
  static checkKeyboardAccessibility(element: HTMLElement): string[] {
    const errors: string[] = [];

    // Check if interactive elements are keyboard accessible
    if (element.tagName === "DIV" || element.tagName === "SPAN") {
      const hasTabIndex = element.hasAttribute("tabindex");
      const hasOnClick = element.onclick !== null;

      if (hasOnClick && !hasTabIndex) {
        errors.push(
          "Clickable element should have tabindex for keyboard access"
        );
      }
    }

    return errors;
  }
}

// React hook for accessibility
export function useAccessibility() {
  const [announcements, setAnnouncements] = React.useState<string[]>([]);

  // Announce message
  const announce = React.useCallback(
    (message: string, priority: "polite" | "assertive" = "polite") => {
      AccessibilityService.announce(message, priority);
      setAnnouncements((prev) => [...prev, message]);

      // Clear announcement after delay
      setTimeout(() => {
        setAnnouncements((prev) => prev.slice(1));
      }, 1000);
    },
    []
  );

  // Set focus
  const setFocus = React.useCallback(
    (element: HTMLElement | string): boolean => {
      return AccessibilityService.setFocus(element);
    },
    []
  );

  // Trap focus
  const trapFocus = React.useCallback(
    (container: HTMLElement): (() => void) => {
      return AccessibilityService.trapFocus(container);
    },
    []
  );

  // Get focusable elements
  const getFocusableElements = React.useCallback(
    (container: HTMLElement): HTMLElement[] => {
      return AccessibilityService.getFocusableElements(container);
    },
    []
  );

  // Check color contrast
  const checkColorContrast = React.useCallback(
    (foreground: string, background: string): number => {
      return AccessibilityService.getColorContrast(foreground, background);
    },
    []
  );

  // Check WCAG compliance
  const checkWCAGCompliance = React.useCallback(
    (foreground: string, background: string) => {
      return AccessibilityService.checkWCAGCompliance(foreground, background);
    },
    []
  );

  return {
    announce,
    setFocus,
    trapFocus,
    getFocusableElements,
    checkColorContrast,
    checkWCAGCompliance,
    announcements,
  };
}

// Keyboard navigation hook
export function useKeyboardNavigation(handlers: KeyboardNavigation) {
  const elementRef = React.useRef<HTMLElement>(null);

  React.useEffect(() => {
    const element = elementRef.current;
    if (!element) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      switch (event.key) {
        case "Enter":
          if (!event.shiftKey && handlers.onEnter) {
            event.preventDefault();
            handlers.onEnter();
          }
          break;
        case " ":
          if (handlers.onSpace) {
            event.preventDefault();
            handlers.onSpace();
          }
          break;
        case "Escape":
          if (handlers.onEscape) {
            event.preventDefault();
            handlers.onEscape();
          }
          break;
        case "ArrowUp":
          if (handlers.onArrowUp) {
            event.preventDefault();
            handlers.onArrowUp();
          }
          break;
        case "ArrowDown":
          if (handlers.onArrowDown) {
            event.preventDefault();
            handlers.onArrowDown();
          }
          break;
        case "ArrowLeft":
          if (handlers.onArrowLeft) {
            event.preventDefault();
            handlers.onArrowLeft();
          }
          break;
        case "ArrowRight":
          if (handlers.onArrowRight) {
            event.preventDefault();
            handlers.onArrowRight();
          }
          break;
        case "Tab":
          if (event.shiftKey && handlers.onShiftTab) {
            handlers.onShiftTab();
          } else if (!event.shiftKey && handlers.onTab) {
            handlers.onTab();
          }
          break;
        case "Home":
          if (handlers.onHome) {
            event.preventDefault();
            handlers.onHome();
          }
          break;
        case "End":
          if (handlers.onEnd) {
            event.preventDefault();
            handlers.onEnd();
          }
          break;
        case "PageUp":
          if (handlers.onPageUp) {
            event.preventDefault();
            handlers.onPageUp();
          }
          break;
        case "PageDown":
          if (handlers.onPageDown) {
            event.preventDefault();
            handlers.onPageDown();
          }
          break;
      }
    };

    element.addEventListener("keydown", handleKeyDown);
    return () => element.removeEventListener("keydown", handleKeyDown);
  }, [handlers]);

  return elementRef;
}

// Focus management hook
export function useFocusManagement(options: FocusManagement = {}) {
  const containerRef = React.useRef<HTMLElement>(null);
  const previousFocusRef = React.useRef<HTMLElement | null>(null);

  React.useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let cleanup: (() => void) | undefined;

    // Save previous focus
    if (options.restoreFocus) {
      previousFocusRef.current = document.activeElement as HTMLElement;
    }

    // Set initial focus
    if (options.initialFocus) {
      if (typeof options.initialFocus === "string") {
        const element = document.getElementById(options.initialFocus);
        element?.focus();
      } else {
        options.initialFocus.focus();
      }
    } else if (options.autoFocus) {
      const focusableElements =
        AccessibilityService.getFocusableElements(container);
      if (focusableElements.length > 0) {
        focusableElements[0].focus();
      }
    }

    // Trap focus if needed
    if (options.trapFocus) {
      cleanup = AccessibilityService.trapFocus(container);
    }

    return () => {
      // Restore focus
      if (options.restoreFocus && previousFocusRef.current) {
        previousFocusRef.current.focus();
      }

      // Set final focus
      if (options.finalFocus) {
        if (typeof options.finalFocus === "string") {
          const element = document.getElementById(options.finalFocus);
          element?.focus();
        } else {
          options.finalFocus.focus();
        }
      }

      // Cleanup focus trap
      if (cleanup) {
        cleanup();
      }
    };
  }, [options]);

  return containerRef;
}

// Accessible component HOC
export function withAccessibility<P extends object>(
  Component: React.ComponentType<P>
) {
  return function AccessibleComponent(props: P & AriaAttributes) {
    const { announce } = useAccessibility();

    // Filter out aria props
    const ariaProps: AriaAttributes = {};
    const otherProps: P = {} as P;

    Object.entries(props).forEach(([key, value]) => {
      if (key.startsWith("aria-")) {
        (ariaProps as Record<string, unknown>)[key] = value;
      } else {
        (otherProps as Record<string, unknown>)[key] = value;
      }
    });

    return React.createElement(Component, { ...otherProps, ...ariaProps });
  };
}

// Accessibility utilities
export const accessibilityUtils = {
  // Generate unique ID
  generateId: (prefix: string = "acc"): string => {
    return AccessibilityService.generateId(prefix);
  },

  // Check if element is focusable
  isFocusable: (element: HTMLElement): boolean => {
    const focusableSelectors = [
      "button:not([disabled])",
      "input:not([disabled])",
      "select:not([disabled])",
      "textarea:not([disabled])",
      "a[href]",
      '[tabindex]:not([tabindex="-1"])',
      '[contenteditable="true"]',
    ].join(", ");

    const focusableElements = Array.from(
      document.querySelectorAll(focusableSelectors)
    );
    return focusableElements.includes(element);
  },

  // Get all headings in document
  getHeadings: (): HTMLElement[] => {
    return Array.from(document.querySelectorAll("h1, h2, h3, h4, h5, h6"));
  },

  // Check heading hierarchy
  checkHeadingHierarchy: (): { valid: boolean; errors: string[] } => {
    const headings = accessibilityUtils.getHeadings();
    const errors: string[] = [];
    let previousLevel = 0;

    headings.forEach((heading, index) => {
      const level = parseInt(heading.tagName.charAt(1));

      if (index === 0 && level !== 1) {
        errors.push("First heading should be h1");
      }

      if (level > previousLevel + 1) {
        errors.push(`Heading level skipped: h${previousLevel} to h${level}`);
      }

      previousLevel = level;
    });

    return {
      valid: errors.length === 0,
      errors,
    };
  },

  // Check for alt text on images
  checkImageAltText: (): { valid: boolean; errors: string[] } => {
    const images = Array.from(document.querySelectorAll("img"));
    const errors: string[] = [];

    images.forEach((img, index) => {
      if (!img.alt) {
        errors.push(`Image ${index + 1} missing alt text`);
      }
    });

    return {
      valid: errors.length === 0,
      errors,
    };
  },

  // Check form labels
  checkFormLabels: (): { valid: boolean; errors: string[] } => {
    const inputs = Array.from(
      document.querySelectorAll("input, select, textarea")
    );
    const errors: string[] = [];

    inputs.forEach((input, index) => {
      const hasLabel =
        document.querySelector(`label[for="${input.id}"]`) ||
        input.getAttribute("aria-label") ||
        input.getAttribute("aria-labelledby");

      if (!hasLabel) {
        errors.push(`Form input ${index + 1} missing label`);
      }
    });

    return {
      valid: errors.length === 0,
      errors,
    };
  },

  // Run full accessibility audit
  runAudit: (): {
    overall: boolean;
    results: {
      headingHierarchy: { valid: boolean; errors: string[] };
      imageAltText: { valid: boolean; errors: string[] };
      formLabels: { valid: boolean; errors: string[] };
    };
  } => {
    const results = {
      headingHierarchy: accessibilityUtils.checkHeadingHierarchy(),
      imageAltText: accessibilityUtils.checkImageAltText(),
      formLabels: accessibilityUtils.checkFormLabels(),
    };
    return {
      overall:
        results.headingHierarchy.valid &&
        results.imageAltText.valid &&
        results.formLabels.valid,
      results,
    };
  },
};

// Create accessibility service instance
export function createAccessibilityService(): typeof AccessibilityService {
  return AccessibilityService;
}
