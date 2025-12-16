---
name: brand-guidelines
description: Applies the project's design system colors and typography based on shadcn/ui conventions. Use it when applying consistent styling, visual formatting, or design standards to components and interfaces.
---

# Project Design System

## Overview

This skill provides access to the project's design system based on modern shadcn/ui conventions with dual theme support.

**Keywords**: branding, design system, visual identity, styling, color palette, typography, theme, visual formatting, visual design, shadcn

## Design System

### Colors

The project uses oklch color format with CSS custom properties for flexible theming.

**Light Theme:**

- Background: `oklch(1 0 0)` - Pure white
- Foreground: `oklch(0.145 0 0)` - Near black text
- Primary: `oklch(0.648 0.2 131.684)` - Green accent
- Secondary: `oklch(0.967 0.001 286.375)` - Light neutral
- Muted: `oklch(0.97 0 0)` - Subtle gray
- Accent: `oklch(0.97 0 0)` - Accent elements
- Destructive: `oklch(0.58 0.22 27)` - Error/warning red
- Border: `oklch(0.922 0 0)` - Subtle borders

**Dark Theme:**

- Background: `oklch(0.145 0 0)` - Near black
- Foreground: `oklch(0.985 0 0)` - Near white text
- Primary: `oklch(0.648 0.2 131.684)` - Green accent (same)
- Secondary: `oklch(0.274 0.006 286.033)` - Dark neutral
- Muted: `oklch(0.269 0 0)` - Muted dark gray
- Accent: `oklch(0.371 0 0)` - Dark accent
- Destructive: `oklch(0.704 0.191 22.216)` - Lighter destructive for dark mode
- Border: `oklch(1 0 0 / 10%)` - Transparent white border

**Chart Colors:**

- Chart 1: `oklch(0.871 0.15 154.449)`
- Chart 2: `oklch(0.723 0.219 149.579)`
- Chart 3: `oklch(0.627 0.194 149.214)`
- Chart 4: `oklch(0.527 0.154 150.069)`
- Chart 5: `oklch(0.448 0.119 151.328)`

### Typography

- **All Text**: JetBrains Mono Variable (monospace)
- **Fallback**: System monospace fonts
- **Style**: Modern developer-focused aesthetic

### Border Radius

- Base radius: `0.625rem` (10px)
- sm: `calc(var(--radius) - 4px)` - 6px
- md: `calc(var(--radius) - 2px)` - 8px
- lg: `var(--radius)` - 10px
- xl: `calc(var(--radius) + 4px)` - 14px
- 2xl: `calc(var(--radius) + 8px)` - 18px
- 3xl: `calc(var(--radius) + 12px)` - 22px
- 4xl: `calc(var(--radius) + 16px)` - 26px

## Features

### Theme Support

- Automatic dark/light theme switching
- Consistent color mapping across themes
- Uses `.dark` class selector for dark mode activation

### Component System

- Based on shadcn/ui conventions
- Semantic color naming (primary, secondary, muted, accent)
- Specialized sidebar color tokens
- Chart color palette for data visualization

### Usage Guidelines

**IMPORTANT: Always prefer using existing UI components from `src/components/ui/`**

The project includes a comprehensive component library. Before creating new components, check if suitable components already exist:

- **Layout**: Card, Separator, Aspect Ratio, Resizable, Sidebar
- **Forms**: Input, Textarea, Select, Combobox, Checkbox, Radio Group, Switch, Calendar, Input OTP
- **Buttons**: Button, Button Group, Toggle, Toggle Group
- **Navigation**: Breadcrumb, Navigation Menu, Menubar, Tabs, Pagination
- **Feedback**: Alert, Alert Dialog, Dialog, Drawer, Sheet, Sonner (toast), Progress, Spinner, Skeleton
- **Data Display**: Table, Badge, Avatar, Chart, Empty, KBD
- **Overlays**: Popover, Tooltip, Hover Card, Context Menu, Dropdown Menu, Command
- **Interactive**: Accordion, Carousel, Collapsible, Scroll Area, Slider

All components follow the design system's color tokens and theming conventions.

### Accessibility

- High contrast ratios in both themes
- Semantic color usage (destructive for errors)
- Focus rings with `--ring` color
- Border and input states clearly defined

## Technical Details

### Color Format

- Uses oklch color space for perceptually uniform colors
- Supports alpha transparency (e.g., `oklch(1 0 0 / 10%)`)
- CSS custom properties for runtime theme switching

### Font Management

- Uses `@fontsource-variable/jetbrains-mono` package
- Single font family for consistency
- Monospace design suitable for code and data display

### Integration

- Built with Tailwind CSS v4
- Uses `@theme inline` for custom property mapping
- Includes `tw-animate-css` for animations
- Follows shadcn/ui theming patterns
