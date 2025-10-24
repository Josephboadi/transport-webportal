import React, { useEffect, useState } from "react";

// Help system types and interfaces
export interface HelpArticle {
  id: string;
  title: string;
  content: string;
  category: HelpCategory;
  tags: string[];
  relatedArticles: string[];
  views: number;
  helpful: number;
  notHelpful: number;
  author: string;
  createdAt: Date;
  updatedAt: Date;
  isPublished: boolean;
  searchVector?: string; // For full-text search
}

export interface HelpCategory {
  id: string;
  name: string;
  description: string;
  icon: string;
  parentId?: string;
  order: number;
  isActive: boolean;
}

export interface HelpSearchResult {
  article: HelpArticle;
  score: number;
  highlights: Array<{
    field: string;
    fragments: string[];
  }>;
}

export interface HelpTour {
  id: string;
  name: string;
  description: string;
  steps: HelpTourStep[];
  targetRole?: string;
  targetPage?: string;
  isActive: boolean;
  isRequired: boolean;
}

export interface HelpTourStep {
  id: string;
  title: string;
  content: string;
  target: string; // CSS selector
  placement: "top" | "bottom" | "left" | "right" | "center";
  action?: "click" | "hover" | "focus" | "input";
  waitFor?: string; // CSS selector to wait for
  skipIf?: string; // Condition to skip step
  allowSkip: boolean;
  order: number;
}

export interface HelpFeedback {
  id: string;
  articleId: string;
  userId: string;
  rating: 1 | 2 | 3 | 4 | 5;
  comment?: string;
  helpful: boolean;
  createdAt: Date;
}

// Default help categories
export const DEFAULT_HELP_CATEGORIES: Omit<HelpCategory, "id">[] = [
  {
    name: "Getting Started",
    description: "Basic guides for new users",
    icon: "🚀",
    order: 1,
    isActive: true,
  },
  {
    name: "User Management",
    description: "Managing users, roles, and permissions",
    icon: "👥",
    order: 2,
    isActive: true,
  },
  {
    name: "Booking Management",
    description: "Creating and managing bookings",
    icon: "📅",
    order: 3,
    isActive: true,
  },
  {
    name: "Payment Processing",
    description: "Payment setup and processing",
    icon: "💳",
    order: 4,
    isActive: true,
  },
  {
    name: "Vehicle Management",
    description: "Managing vehicle fleet",
    icon: "🚌",
    order: 5,
    isActive: true,
  },
  {
    name: "Route Management",
    description: "Creating and managing routes",
    icon: "🗺️",
    order: 6,
    isActive: true,
  },
  {
    name: "Analytics & Reports",
    description: "Understanding analytics and reports",
    icon: "📊",
    order: 7,
    isActive: true,
  },
  {
    name: "System Administration",
    description: "Advanced system configuration",
    icon: "⚙️",
    order: 8,
    isActive: true,
  },
  {
    name: "Troubleshooting",
    description: "Common issues and solutions",
    icon: "🔧",
    order: 9,
    isActive: true,
  },
];

// Default help articles
export const DEFAULT_HELP_ARTICLES: Omit<
  HelpArticle,
  "id" | "createdAt" | "updatedAt"
>[] = [
  {
    title: "Getting Started with the Transport Management System",
    content: `
# Getting Started

Welcome to the Transport Management System! This guide will help you understand the basics and get you up and running quickly.

## System Overview

The Transport Management System is a comprehensive solution for managing transportation operations, including:

- User and role management
- Vehicle fleet management
- Route planning and optimization
- Booking and payment processing
- Real-time tracking and monitoring
- Analytics and reporting

## First Steps

1. **Complete Your Profile**: Update your profile information and preferences
2. **Explore the Dashboard**: Familiarize yourself with the main dashboard
3. **Review Your Permissions**: Understand what features you can access
4. **Take a Tour**: Use our interactive tour to learn key features

## Getting Help

- Use the search bar to find specific information
- Browse categories for related topics
- Contact support if you need additional assistance
- Check the video tutorials for visual guidance

## Keyboard Shortcuts

- \`Ctrl + K\`: Quick search
- \`Ctrl + /\`: Toggle help panel
- \`Escape\`: Close modals and overlays
- \`Ctrl + S\`: Save current form
    `,
    category: {
      id: "getting-started",
      name: "Getting Started",
      description: "",
      icon: "🚀",
      order: 1,
      isActive: true,
    },
    tags: ["beginner", "overview", "tutorial"],
    relatedArticles: ["dashboard-overview", "user-profile"],
    views: 0,
    helpful: 0,
    notHelpful: 0,
    author: "System Administrator",
    isPublished: true,
  },
  {
    title: "Managing User Accounts",
    content: `
# Managing User Accounts

This guide covers how to create, manage, and remove user accounts in the system.

## Creating a New User

1. Navigate to **Users** > **All Users**
2. Click the **Add User** button
3. Fill in the required information:
   - First Name and Last Name
   - Email address (must be unique)
   - Phone number
   - Role and permissions
4. Set a temporary password or send invitation email
5. Click **Create User**

## Editing User Information

1. Go to **Users** > **All Users**
2. Find the user you want to edit
3. Click the **Edit** button next to their name
4. Make the necessary changes
5. Click **Save Changes**

## Managing User Roles

Users can have different roles with varying permissions:

- **Admin**: Full system access
- **Manager**: Manage operations and staff
- **Operator**: Handle daily operations
- **Driver**: Access driver-specific features
- **Passenger**: Book and manage trips

## Deactivating Users

1. Select the user from the user list
2. Click **Deactivate** 
3. Confirm the deactivation
4. The user will no longer be able to access the system

## Best Practices

- Regularly review user access and remove inactive accounts
- Use the principle of least privilege for user permissions
- Keep user information up to date
- Monitor user activity for security purposes
    `,
    category: {
      id: "user-management",
      name: "User Management",
      description: "",
      icon: "👥",
      order: 2,
      isActive: true,
    },
    tags: ["users", "roles", "permissions", "administration"],
    relatedArticles: ["role-management", "security-best-practices"],
    views: 0,
    helpful: 0,
    notHelpful: 0,
    author: "System Administrator",
    isPublished: true,
  },
  {
    title: "Booking Management Guide",
    content: `
# Booking Management Guide

Learn how to create, manage, and track bookings in the system.

## Creating a New Booking

1. Navigate to **Bookings** > **Create Booking**
2. Select the route and date
3. Choose available seats
4. Enter passenger information
5. Process payment
6. Confirm booking

## Managing Existing Bookings

### Viewing Bookings
- Go to **Bookings** > **All Bookings**
- Use filters to find specific bookings
- Click on any booking to view details

### Modifying Bookings
1. Select the booking you want to modify
2. Click **Edit Booking**
3. Make necessary changes
4. Save the modifications

### Canceling Bookings
1. Select the booking to cancel
2. Click **Cancel Booking**
3. Select cancellation reason
4. Process any applicable refunds

## Booking Statuses

- **Pending**: Awaiting confirmation or payment
- **Confirmed**: Booking is confirmed and paid
- **Boarded**: Passenger has boarded the vehicle
- **Completed**: Trip has been completed
- **Cancelled**: Booking was cancelled
- **No-Show**: Passenger did not show up

## Payment Processing

- Multiple payment methods supported
- Automatic receipt generation
- Refund processing capabilities
- Payment history tracking

## Notifications

- Automatic booking confirmations
- Payment receipts
- Trip reminders
- Status updates

## Troubleshooting

### Common Issues

**Payment Failed**
- Check payment method details
- Verify sufficient funds
- Try alternative payment method
- Contact support if issue persists

**Seat Not Available**
- Selected seat may have been taken
- Refresh available seats
- Choose alternative seat
- Consider different time slot

**Booking Not Found**
- Verify booking reference
- Check booking date
- Search by passenger name
- Contact support for assistance
    `,
    category: {
      id: "booking-management",
      name: "Booking Management",
      description: "",
      icon: "📅",
      order: 3,
      isActive: true,
    },
    tags: ["bookings", "reservations", "payments", "customer-service"],
    relatedArticles: ["payment-processing", "refund-policy"],
    views: 0,
    helpful: 0,
    notHelpful: 0,
    author: "System Administrator",
    isPublished: true,
  },
];

// Default help tours
export const DEFAULT_HELP_TOURS: Omit<HelpTour, "id">[] = [
  {
    name: "Dashboard Overview",
    description: "Learn your way around the main dashboard",
    steps: [
      {
        id: "welcome",
        title: "Welcome to Your Dashboard",
        content:
          "This is your main workspace. Let's take a quick tour of the key features.",
        target: ".dashboard-container",
        placement: "center",
        allowSkip: true,
        order: 1,
      },
      {
        id: "navigation",
        title: "Navigation Menu",
        content:
          "Use this menu to access all system features. Your available options depend on your role.",
        target: ".sidebar-navigation",
        placement: "right",
        allowSkip: true,
        order: 2,
      },
      {
        id: "quick-actions",
        title: "Quick Actions",
        content: "Access frequently used features quickly from here.",
        target: ".quick-actions",
        placement: "bottom",
        allowSkip: true,
        order: 3,
      },
      {
        id: "notifications",
        title: "Notifications",
        content: "Stay updated with important alerts and messages here.",
        target: ".notification-center",
        placement: "left",
        allowSkip: true,
        order: 4,
      },
    ],
    targetRole: "all",
    targetPage: "/dashboard",
    isActive: true,
    isRequired: false,
  },
  {
    name: "Creating Your First Booking",
    description: "Step-by-step guide to creating a booking",
    steps: [
      {
        id: "start-booking",
        title: "Start a New Booking",
        content: "Click here to begin creating a new booking.",
        target: ".create-booking-btn",
        placement: "bottom",
        action: "click",
        allowSkip: true,
        order: 1,
      },
      {
        id: "select-route",
        title: "Select Route",
        content: "Choose the route for your trip from the available options.",
        target: ".route-selector",
        placement: "right",
        waitFor: ".route-selector",
        allowSkip: true,
        order: 2,
      },
      {
        id: "choose-date",
        title: "Choose Date",
        content: "Select your preferred travel date.",
        target: ".date-picker",
        placement: "bottom",
        waitFor: ".date-picker",
        allowSkip: true,
        order: 3,
      },
      {
        id: "select-seats",
        title: "Select Seats",
        content: "Choose your preferred seats from the available options.",
        target: ".seat-selector",
        placement: "top",
        waitFor: ".seat-selector",
        allowSkip: true,
        order: 4,
      },
      {
        id: "passenger-info",
        title: "Passenger Information",
        content: "Enter passenger details for the booking.",
        target: ".passenger-form",
        placement: "left",
        waitFor: ".passenger-form",
        allowSkip: true,
        order: 5,
      },
      {
        id: "payment",
        title: "Payment",
        content: "Complete your booking by processing payment.",
        target: ".payment-section",
        placement: "top",
        waitFor: ".payment-section",
        allowSkip: true,
        order: 6,
      },
    ],
    targetRole: "passenger,operator,manager",
    targetPage: "/bookings/create",
    isActive: true,
    isRequired: false,
  },
];

// Help system service
export class HelpSystemService {
  private articles: Map<string, HelpArticle> = new Map();
  private categories: Map<string, HelpCategory> = new Map();
  private tours: Map<string, HelpTour> = new Map();
  private feedback: Map<string, HelpFeedback[]> = new Map();
  private searchIndex: Map<string, string[]> = new Map();

  constructor() {
    this.initializeCategories();
    this.initializeArticles();
    this.initializeTours();
    this.buildSearchIndex();
  }

  private initializeCategories() {
    DEFAULT_HELP_CATEGORIES.forEach((category, index) => {
      const fullCategory: HelpCategory = {
        ...category,
        id: `category_${index + 1}`,
      };
      this.categories.set(fullCategory.id, fullCategory);
    });
  }

  private initializeArticles() {
    DEFAULT_HELP_ARTICLES.forEach((article, index) => {
      const fullArticle: HelpArticle = {
        ...article,
        id: `article_${index + 1}`,
        createdAt: new Date(),
        updatedAt: new Date(),
        searchVector: this.generateSearchVector(
          article.title,
          article.content,
          article.tags
        ),
      };
      this.articles.set(fullArticle.id, fullArticle);
    });
  }

  private initializeTours() {
    DEFAULT_HELP_TOURS.forEach((tour, index) => {
      const fullTour: HelpTour = {
        ...tour,
        id: `tour_${index + 1}`,
      };
      this.tours.set(fullTour.id, fullTour);
    });
  }

  private generateSearchVector(
    title: string,
    content: string,
    tags: string[]
  ): string {
    const text = `${title} ${content} ${tags.join(" ")}`;
    return text
      .toLowerCase()
      .replace(/[^\w\s]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  private buildSearchIndex() {
    this.searchIndex.clear();

    this.articles.forEach((article, id) => {
      const words = article.searchVector?.split(" ") || [];
      words.forEach((word) => {
        if (word.length > 2) {
          if (!this.searchIndex.has(word)) {
            this.searchIndex.set(word, []);
          }
          this.searchIndex.get(word)!.push(id);
        }
      });
    });
  }

  // Article management
  async createArticle(
    article: Omit<HelpArticle, "id" | "createdAt" | "updatedAt">
  ): Promise<HelpArticle> {
    const newArticle: HelpArticle = {
      ...article,
      id: this.generateId(),
      createdAt: new Date(),
      updatedAt: new Date(),
      searchVector: this.generateSearchVector(
        article.title,
        article.content,
        article.tags
      ),
    };

    this.articles.set(newArticle.id, newArticle);
    this.buildSearchIndex();
    return newArticle;
  }

  async updateArticle(
    id: string,
    updates: Partial<HelpArticle>
  ): Promise<HelpArticle | null> {
    const article = this.articles.get(id);
    if (!article) return null;

    const updatedArticle: HelpArticle = {
      ...article,
      ...updates,
      updatedAt: new Date(),
    };

    if (updates.title || updates.content || updates.tags) {
      updatedArticle.searchVector = this.generateSearchVector(
        updatedArticle.title,
        updatedArticle.content,
        updatedArticle.tags
      );
    }

    this.articles.set(id, updatedArticle);
    this.buildSearchIndex();
    return updatedArticle;
  }

  async deleteArticle(id: string): Promise<boolean> {
    const success = this.articles.delete(id);
    if (success) {
      this.buildSearchIndex();
    }
    return success;
  }

  async getArticle(id: string): Promise<HelpArticle | null> {
    const article = this.articles.get(id);
    if (article) {
      // Increment view count
      article.views++;
      this.articles.set(id, article);
    }
    return article || null;
  }

  async getArticles(
    categoryId?: string,
    publishedOnly: boolean = true
  ): Promise<HelpArticle[]> {
    const articles = Array.from(this.articles.values());
    return articles.filter((article) => {
      if (publishedOnly && !article.isPublished) return false;
      if (categoryId && article.category.id !== categoryId) return false;
      return true;
    });
  }

  // Search functionality
  async searchArticles(
    query: string,
    limit: number = 10
  ): Promise<HelpSearchResult[]> {
    const terms = query
      .toLowerCase()
      .replace(/[^\w\s]/g, " ")
      .split(" ")
      .filter((term) => term.length > 2);
    const articleScores = new Map<string, number>();

    terms.forEach((term) => {
      const articleIds = this.searchIndex.get(term) || [];
      articleIds.forEach((id) => {
        const currentScore = articleScores.get(id) || 0;
        articleScores.set(id, currentScore + 1);
      });
    });

    const results: HelpSearchResult[] = [];

    Array.from(articleScores.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit)
      .forEach(([articleId, score]) => {
        const article = this.articles.get(articleId);
        if (article && article.isPublished) {
          results.push({
            article,
            score,
            highlights: this.generateHighlights(article, terms),
          });
        }
      });

    return results;
  }

  private generateHighlights(
    article: HelpArticle,
    terms: string[]
  ): Array<{ field: string; fragments: string[] }> {
    const highlights: Array<{ field: string; fragments: string[] }> = [];

    // Highlight in title
    const titleFragments = this.extractFragments(article.title, terms, 100);
    if (titleFragments.length > 0) {
      highlights.push({ field: "title", fragments: titleFragments });
    }

    // Highlight in content
    const contentFragments = this.extractFragments(article.content, terms, 200);
    if (contentFragments.length > 0) {
      highlights.push({ field: "content", fragments: contentFragments });
    }

    return highlights;
  }

  private extractFragments(
    text: string,
    terms: string[],
    maxLength: number
  ): string[] {
    const fragments: string[] = [];
    const lowerText = text.toLowerCase();

    terms.forEach((term) => {
      const index = lowerText.indexOf(term);
      if (index !== -1) {
        const start = Math.max(0, index - 50);
        const end = Math.min(text.length, index + term.length + 50);
        const fragment = text.substring(start, end);

        if (!fragments.includes(fragment)) {
          fragments.push(fragment);
        }
      }
    });

    return fragments.slice(0, 3); // Limit to 3 fragments
  }

  // Category management
  async getCategories(): Promise<HelpCategory[]> {
    return Array.from(this.categories.values()).filter((cat) => cat.isActive);
  }

  // Tour management
  async getTours(role?: string, page?: string): Promise<HelpTour[]> {
    const tours = Array.from(this.tours.values());
    return tours.filter((tour) => {
      if (!tour.isActive) return false;
      if (
        role &&
        tour.targetRole &&
        tour.targetRole !== "all" &&
        tour.targetRole !== role
      )
        return false;
      if (page && tour.targetPage && tour.targetPage !== page) return false;
      return true;
    });
  }

  async getTour(id: string): Promise<HelpTour | null> {
    return this.tours.get(id) || null;
  }

  // Feedback management
  async submitFeedback(
    feedback: Omit<HelpFeedback, "id" | "createdAt">
  ): Promise<HelpFeedback> {
    const newFeedback: HelpFeedback = {
      ...feedback,
      id: this.generateId(),
      createdAt: new Date(),
    };

    if (!this.feedback.has(feedback.articleId)) {
      this.feedback.set(feedback.articleId, []);
    }

    this.feedback.get(feedback.articleId)!.push(newFeedback);

    // Update article helpfulness scores
    const article = this.articles.get(feedback.articleId);
    if (article) {
      if (feedback.helpful) {
        article.helpful++;
      } else {
        article.notHelpful++;
      }
      this.articles.set(feedback.articleId, article);
    }

    return newFeedback;
  }

  async getArticleFeedback(articleId: string): Promise<HelpFeedback[]> {
    return this.feedback.get(articleId) || [];
  }

  // Popular articles
  async getPopularArticles(limit: number = 5): Promise<HelpArticle[]> {
    const articles = Array.from(this.articles.values())
      .filter((article) => article.isPublished)
      .sort((a, b) => {
        // Sort by views and helpfulness ratio
        const scoreA =
          a.views + (a.helpful / Math.max(1, a.helpful + a.notHelpful)) * 10;
        const scoreB =
          b.views + (b.helpful / Math.max(1, b.helpful + b.notHelpful)) * 10;
        return scoreB - scoreA;
      });

    return articles.slice(0, limit);
  }

  // Related articles
  async getRelatedArticles(
    articleId: string,
    limit: number = 3
  ): Promise<HelpArticle[]> {
    const article = this.articles.get(articleId);
    if (!article) return [];

    const relatedArticles: HelpArticle[] = [];

    // Find articles with similar tags
    article.tags.forEach((tag) => {
      this.articles.forEach((otherArticle, otherId) => {
        if (
          otherId !== articleId &&
          otherArticle.isPublished &&
          otherArticle.tags.includes(tag) &&
          !relatedArticles.find((a) => a.id === otherId)
        ) {
          relatedArticles.push(otherArticle);
        }
      });
    });

    // Find articles in the same category
    this.articles.forEach((otherArticle, otherId) => {
      if (
        otherId !== articleId &&
        otherArticle.isPublished &&
        otherArticle.category.id === article.category.id &&
        !relatedArticles.find((a) => a.id === otherId)
      ) {
        relatedArticles.push(otherArticle);
      }
    });

    return relatedArticles.slice(0, limit);
  }

  private generateId(): string {
    return `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

// React hook for help system
export function useHelpSystem() {
  const [service] = useState(() => new HelpSystemService());
  const [articles, setArticles] = useState<HelpArticle[]>([]);
  const [categories, setCategories] = useState<HelpCategory[]>([]);
  const [tours, setTours] = useState<HelpTour[]>([]);
  const [searchResults, setSearchResults] = useState<HelpSearchResult[]>([]);
  const [loading, setLoading] = useState(false);

  const loadArticles = async (categoryId?: string) => {
    setLoading(true);
    try {
      const articleList = await service.getArticles(categoryId);
      setArticles(articleList);
    } catch (error) {
      console.error("Failed to load articles:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadCategories = async () => {
    setLoading(true);
    try {
      const categoryList = await service.getCategories();
      setCategories(categoryList);
    } catch (error) {
      console.error("Failed to load categories:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadTours = async (role?: string, page?: string) => {
    setLoading(true);
    try {
      const tourList = await service.getTours(role, page);
      setTours(tourList);
    } catch (error) {
      console.error("Failed to load tours:", error);
    } finally {
      setLoading(false);
    }
  };

  const searchArticles = async (query: string) => {
    setLoading(true);
    try {
      const results = await service.searchArticles(query);
      setSearchResults(results);
    } catch (error) {
      console.error("Failed to search articles:", error);
    } finally {
      setLoading(false);
    }
  };

  const getArticle = async (id: string) => {
    return service.getArticle(id);
  };

  const submitFeedback = async (
    feedback: Omit<HelpFeedback, "id" | "createdAt">
  ) => {
    const result = await service.submitFeedback(feedback);

    // Update local state if we have the article
    setArticles((prev) =>
      prev.map((article) =>
        article.id === feedback.articleId
          ? {
              ...article,
              helpful: article.helpful + (feedback.helpful ? 1 : 0),
              notHelpful: article.notHelpful + (feedback.helpful ? 0 : 1),
            }
          : article
      )
    );

    return result;
  };

  const getPopularArticles = async (limit?: number) => {
    return service.getPopularArticles(limit);
  };

  const getRelatedArticles = async (articleId: string, limit?: number) => {
    return service.getRelatedArticles(articleId, limit);
  };

  useEffect(() => {
    loadCategories();
    loadArticles();
  }, []);

  return {
    articles,
    categories,
    tours,
    searchResults,
    loading,
    loadArticles,
    loadCategories,
    loadTours,
    searchArticles,
    getArticle,
    submitFeedback,
    getPopularArticles,
    getRelatedArticles,
    service,
  };
}

// React component for help search
export function HelpSearch({
  onResultSelect,
}: {
  onResultSelect: (article: HelpArticle) => void;
}) {
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const { searchArticles, searchResults, loading } = useHelpSystem();

  const handleSearch = async (searchQuery: string) => {
    setQuery(searchQuery);
    if (searchQuery.length > 2) {
      await searchArticles(searchQuery);
      setIsOpen(true);
    } else {
      setIsOpen(false);
    }
  };

  return React.createElement(
    "div",
    {
      className: "relative",
    },
    [
      React.createElement("input", {
        key: "search-input",
        type: "text",
        placeholder: "Search for help...",
        value: query,
        onChange: (e) => handleSearch((e.target as HTMLInputElement).value),
        onFocus: () => setIsOpen(query.length > 2),
        onBlur: () => setTimeout(() => setIsOpen(false), 200),
        className:
          "w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500",
      }),
      isOpen && searchResults.length > 0
        ? React.createElement(
            "div",
            {
              key: "search-results",
              className:
                "absolute top-full left-0 right-0 bg-white border rounded-lg shadow-lg z-50 max-h-96 overflow-y-auto",
            },
            [
              searchResults.map((result, index) =>
                React.createElement(
                  "div",
                  {
                    key: index,
                    className:
                      "p-4 hover:bg-gray-50 cursor-pointer border-b last:border-b-0",
                    onClick: () => {
                      onResultSelect(result.article);
                      setIsOpen(false);
                      setQuery("");
                    },
                  },
                  [
                    React.createElement(
                      "h4",
                      { key: "title", className: "font-medium" },
                      result.article.title
                    ),
                    React.createElement(
                      "p",
                      { key: "category", className: "text-sm text-gray-600" },
                      result.article.category.name
                    ),
                    result.highlights.length > 0
                      ? React.createElement(
                          "div",
                          {
                            key: "highlights",
                            className: "text-sm text-gray-700 mt-1",
                          },
                          result.highlights[0].fragments.map((fragment, i) =>
                            React.createElement("span", { key: i }, fragment)
                          )
                        )
                      : null,
                  ]
                )
              ),
            ]
          )
        : null,
      loading
        ? React.createElement(
            "div",
            {
              key: "loading",
              className:
                "absolute top-full left-0 right-0 bg-white border rounded-lg shadow-lg z-50 p-4",
            },
            "Searching..."
          )
        : null,
    ]
  );
}

// React component for help article viewer
export function HelpArticleViewer({
  article,
  onFeedback,
}: {
  article: HelpArticle;
  onFeedback: (rating: number, helpful: boolean) => void;
}) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [showFeedback, setShowFeedback] = useState(false);

  const handleFeedback = () => {
    if (rating > 0) {
      onFeedback(rating, rating >= 4);
      setShowFeedback(false);
      setRating(0);
      setComment("");
    }
  };

  return React.createElement(
    "article",
    {
      className: "prose max-w-none",
    },
    [
      React.createElement(
        "header",
        {
          key: "header",
          className: "mb-6",
        },
        [
          React.createElement(
            "h1",
            { key: "title", className: "text-3xl font-bold mb-2" },
            article.title
          ),
          React.createElement(
            "div",
            {
              key: "meta",
              className: "flex items-center text-sm text-gray-600 space-x-4",
            },
            [
              React.createElement(
                "span",
                { key: "category" },
                `Category: ${article.category.name}`
              ),
              React.createElement(
                "span",
                { key: "views" },
                `${article.views} views`
              ),
              React.createElement(
                "span",
                { key: "helpful" },
                `${article.helpful} found this helpful`
              ),
              React.createElement(
                "span",
                { key: "date" },
                `Updated: ${article.updatedAt.toLocaleDateString()}`
              ),
            ]
          ),
        ]
      ),

      React.createElement("div", {
        key: "content",
        className: "mb-8",
        dangerouslySetInnerHTML: {
          __html: article.content.replace(/\n/g, "<br>"),
        },
      }),

      React.createElement(
        "div",
        {
          key: "tags",
          className: "mb-8",
        },
        [
          React.createElement(
            "h3",
            { key: "title", className: "text-lg font-medium mb-2" },
            "Tags"
          ),
          React.createElement(
            "div",
            { key: "tag-list", className: "flex flex-wrap gap-2" },
            article.tags.map((tag) =>
              React.createElement(
                "span",
                {
                  key: tag,
                  className:
                    "px-2 py-1 bg-blue-100 text-blue-800 text-sm rounded",
                },
                tag
              )
            )
          ),
        ]
      ),

      React.createElement(
        "div",
        {
          key: "feedback",
          className: "border-t pt-6",
        },
        [
          React.createElement(
            "h3",
            { key: "title", className: "text-lg font-medium mb-4" },
            "Was this helpful?"
          ),

          showFeedback
            ? React.createElement(
                "div",
                {
                  key: "feedback-form",
                  className: "space-y-4",
                },
                [
                  React.createElement("div", { key: "rating" }, [
                    React.createElement(
                      "label",
                      {
                        key: "label",
                        className: "block text-sm font-medium mb-2",
                      },
                      "Rate this article:"
                    ),
                    React.createElement(
                      "div",
                      { key: "stars", className: "flex space-x-1" },
                      [1, 2, 3, 4, 5].map((star) =>
                        React.createElement(
                          "button",
                          {
                            key: star,
                            onClick: () => setRating(star),
                            className: `text-2xl ${
                              star <= rating
                                ? "text-yellow-400"
                                : "text-gray-300"
                            } hover:text-yellow-400`,
                          },
                          "★"
                        )
                      )
                    ),
                  ]),

                  React.createElement("div", { key: "comment" }, [
                    React.createElement(
                      "label",
                      {
                        key: "label",
                        className: "block text-sm font-medium mb-2",
                      },
                      "Comments (optional):"
                    ),
                    React.createElement("textarea", {
                      key: "textarea",
                      value: comment,
                      onChange: (e) =>
                        setComment((e.target as HTMLTextAreaElement).value),
                      className:
                        "w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500",
                      rows: 3,
                      placeholder: "Share your feedback...",
                    }),
                  ]),

                  React.createElement(
                    "div",
                    { key: "actions", className: "flex space-x-2" },
                    [
                      React.createElement(
                        "button",
                        {
                          key: "submit",
                          onClick: handleFeedback,
                          disabled: rating === 0,
                          className:
                            "px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400",
                        },
                        "Submit Feedback"
                      ),
                      React.createElement(
                        "button",
                        {
                          key: "cancel",
                          onClick: () => setShowFeedback(false),
                          className:
                            "px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300",
                        },
                        "Cancel"
                      ),
                    ]
                  ),
                ]
              )
            : React.createElement(
                "button",
                {
                  key: "feedback-btn",
                  onClick: () => setShowFeedback(true),
                  className:
                    "px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700",
                },
                "Give Feedback"
              ),
        ]
      ),
    ]
  );
}
