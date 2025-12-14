# Voicescribe Visual Style Guide

## Overview
This style guide defines the visual language and design system for Voicescribe, ensuring consistency across all components and screens.

---

## Color Palette

### Background Colors
```css
Primary Background:   #0a0a0a  /* Main app background */
Secondary Background: #1a1a1a  /* Elevated surfaces */
Card Background:      #252525  /* Cards and containers */
```

### Brand Colors
```css
Primary Blue:   #4f46e5  /* Primary actions, recording button */
Primary Orange: #fb923c  /* Accent color, highlights */
Error Red:      #ef4444  /* Recording state, errors, alerts */
```

### Text Colors
```css
Primary Text:   #ffffff  /* Headings, important text */
Secondary Text: #9ca3af  /* Body text, metadata */
Muted Text:     #6b7280  /* Subtle text, placeholders */
```

### Border & Dividers
```css
Border Color: #374151  /* Card borders, dividers */
```

---

## Typography

### Font Sizes
- **Extra Large**: 32px - Page titles
- **Large**: 24px - Section headers
- **Title**: 18px - Card titles, important labels
- **Body**: 16px - Default body text
- **Small**: 14px - Metadata, captions
- **Tiny**: 12px - Labels, hints

### Font Weights
- **Bold**: 700 - Headings, emphasis
- **Semibold**: 600 - Subheadings, buttons
- **Regular**: 400 - Body text

### Line Heights
- Headings: 1.2
- Body text: 1.5
- Captions: 1.4

---

## Spacing System

Use a consistent 4px base unit:

```
xs:  4px
sm:  8px
md:  12px
lg:  16px
xl:  24px
2xl: 32px
3xl: 48px
```

### Common Patterns
- **Component padding**: 16px (lg)
- **Card margins**: 12px (md)
- **Section gaps**: 24px (xl)
- **Element spacing**: 8-12px (sm-md)

---

## Border Radius

```
Small:  4px  /* Badges, small buttons */
Medium: 8px  /* Input fields, small cards */
Large:  12px /* Cards, containers */
Full:   50%  /* Circular buttons, avatars */
```

---

## Shadows & Elevation

### Card Shadow
```css
shadowColor: '#000'
shadowOffset: { width: 0, height: 2 }
shadowOpacity: 0.1
shadowRadius: 4
elevation: 2
```

### Button Shadow (Active)
```css
shadowColor: '#000'
shadowOffset: { width: 0, height: 4 }
shadowOpacity: 0.3
shadowRadius: 8
elevation: 8
```

---

## Component Specifications

### Buttons

#### Primary Button
- **Background**: `#4f46e5` (Primary Blue)
- **Text**: `#ffffff` (White)
- **Padding**: 12px vertical, 24px horizontal
- **Border Radius**: 8px
- **Font Weight**: 600 (Semibold)
- **Font Size**: 16px

#### Secondary Button
- **Background**: `#1a1a1a` (Secondary Background)
- **Text**: `#ffffff` (White)
- **Padding**: 8px vertical, 12px horizontal
- **Border Radius**: 8px
- **Font Weight**: 600 (Semibold)
- **Font Size**: 14px

#### Record Button
- **Size**: 80px diameter (default)
- **Background**: `#4f46e5` (idle), `#ef4444` (recording)
- **Icon Size**: 40% of button size
- **Shadow**: Elevated (see above)
- **Animation**: Pulse effect when recording

### Cards

#### Transcript Card
- **Background**: `#252525` (Card Background)
- **Border**: 1px solid `#374151`
- **Border Radius**: 12px
- **Padding**: 16px
- **Margin Bottom**: 12px
- **Gap**: 12px between internal elements

### Icons
- **Default Size**: 20-24px
- **Large Icons**: 32-40px
- **Button Icons**: 16px (relative to button size)
- **Color**: Context-dependent (usually `#9ca3af` for metadata)

---

## Animations & Transitions

### Standard Timing
- **Fast**: 150ms - Hover states, small changes
- **Normal**: 300ms - Most transitions
- **Slow**: 500ms - Page transitions

### Easing Functions
- **Standard**: ease-in-out
- **Enter**: ease-out
- **Exit**: ease-in

### Common Animations

#### Button Press
```typescript
scale: 1 → 0.9 (on press)
duration: 150ms
spring: { friction: 3, tension: 40 }
```

#### Pulse Effect (Recording)
```typescript
scale: 1 → 1.2 → 1
duration: 2000ms (1000ms each direction)
loop: infinite
opacity: 0.3 → 0
```

---

## Accessibility

### Touch Targets
- **Minimum size**: 44x44px
- **Recommended spacing**: 8px between interactive elements

### Contrast Ratios
- **Primary text on dark background**: 21:1 (AAA)
- **Secondary text on dark background**: 7:1 (AA+)
- **Primary blue on dark background**: 4.5:1+ (AA)

### States
- **Active**: 0.7 opacity
- **Disabled**: 0.5 opacity
- **Focus**: 2px outline with primary color

---

## Layout Patterns

### Screen Container
```
padding: 16px
backgroundColor: #0a0a0a
```

### List Pattern
```
gap: 12px between items
padding: 16px horizontal
```

### Form Pattern
```
gap: 16px between fields
label: 14px, #9ca3af
input: 16px, #ffffff
```

---

## Dark Mode (Default)

The app uses dark mode by default:
- **User Interface Style**: Dark
- **Status Bar**: Light content
- **Navigation Bar**: Dark background

---

## Icon Library

**Using**: Lucide React Native

### Common Icons
- `Mic` - Recording
- `Clock` - Time/Duration
- `Settings` - Settings/Configuration
- `FileText` - Transcripts
- `CheckCircle` - Success states
- `AlertCircle` - Warning/Error states

---

## Best Practices

### Do's ✅
- Use the defined color palette consistently
- Follow the 4px spacing system
- Maintain minimum 44x44px touch targets
- Apply consistent border radius across similar components
- Use appropriate font weights for hierarchy
- Animate user interactions for better feedback

### Don'ts ❌
- Don't use arbitrary colors outside the palette
- Don't mix spacing values (stick to the system)
- Don't make touch targets smaller than 44px
- Don't use more than 3 font weights in a single view
- Don't overuse animations (keep them purposeful)
- Don't sacrifice contrast for aesthetics

---

## File Reference

### Configuration Files
- `tailwind.config.js` - Color palette and theme configuration
- `global.css` - Global styles and Tailwind setup
- `app.json` - App metadata and splash screen

### Component Examples
- `components/RecordButton.tsx` - Animated button pattern
- `components/TranscriptCard.tsx` - Card component pattern
- `app/(tabs)/index.tsx` - Screen layout pattern

---

## Updates & Maintenance

**Last Updated**: November 25, 2025  
**Version**: 1.0.0

When making style updates:
1. Update `tailwind.config.js` for color/theme changes
2. Update this guide to reflect changes
3. Ensure all existing components comply with new standards
4. Test on both iOS and Android platforms
