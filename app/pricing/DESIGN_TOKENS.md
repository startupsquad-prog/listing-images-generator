# Pricing Page Design Tokens

This document breaks down all the design tokens and styling decisions used in the pricing page to match the exact design.

## Typography

### Font Family
- **Primary Font**: Geist Sans (via `font-sans` class, which uses `--font-geist-sans` CSS variable)
- Applied globally through the layout component

### Font Sizes & Weights

#### Header Banner Text
- **Size**: `text-base md:text-lg` (16px / 18px)
- **Weight**: `font-medium` (500)
- **Color**: White (#ffffff)

#### Main Title ("Pricing options")
- **Size**: `text-3xl` (30px / 1.875rem)
- **Weight**: `font-bold` (700)
- **Color**: `text-gray-900` (#111827)

#### Pricing Tier Labels (Best value, 50% OFF)
- **Size**: `text-sm` (14px)
- **Weight**: `font-normal` (400) for "Best value", `font-medium` (500) for "50% OFF"
- **Color**: Dark gray (#111827) for "Best value", White (#ffffff) for "50% OFF"

#### Original Prices (Struck through)
- **Size**: `text-lg` (18px)
- **Weight**: Regular (default)
- **Color**: `text-gray-400` (#9ca3af)
- **Decoration**: `line-through`

#### Discounted Prices
- **Main Price**: `text-5xl` (48px / 3rem) with `font-bold` (700)
- **"/month" suffix**: `text-xl` (20px / 1.25rem) with `font-bold` (700)
- **Color**: `text-gray-900` (#111827)

#### Payment Terms ("Pay yearly", "Pay quarterly", "Pay monthly")
- **Size**: `text-sm` (14px)
- **Weight**: Regular (default)
- **Color**: `text-gray-500` (#6b7280)
- **Alignment**: Centered

#### Buy Now Button Text
- **Size**: `text-lg` (18px)
- **Weight**: `font-bold` (700)
- **Color**: White (#ffffff)

## Colors

### Gradients

#### Header Banner
- **Direction**: Left to Right
- **Start**: Purple (#9333ea)
- **End**: Pink (#ec4899)
- **CSS**: `linear-gradient(to right, #9333ea, #ec4899)`

#### Monthly Plan Border
- **Direction**: Left to Right
- **Start**: Blue (#3b82f6)
- **End**: Red (#ef4444)
- **CSS**: `linear-gradient(to right, #3b82f6, #ef4444)`

#### Buy Now Button
- **Direction**: Left to Right
- **Start**: Purple (#9333ea)
- **End**: Orange/Red (#f97316)
- **CSS**: `linear-gradient(to right, #9333ea, #f97316)`

### Solid Colors

#### Backgrounds
- **Page Background**: Light gray (`bg-gray-50` - #f9fafb)
- **Card Background**: White (`bg-white` - #ffffff)
- **Pricing Tier Background**: Light gray (`bg-gray-100` - #f3f4f6)
- **Best Value Tag Background**: White (#ffffff)
- **50% OFF Tag Background**: Red (#ef4444)

#### Borders
- **Best Value Tag Border**: Light blue (#60a5fa)
- **Border Width**: 1px solid

#### Text Colors
- **Primary Text**: Dark gray (`text-gray-900` - #111827)
- **Secondary Text**: Medium gray (`text-gray-500` - #6b7280)
- **Muted Text**: Light gray (`text-gray-400` - #9ca3af)
- **White Text**: #ffffff (for banners and tags)

#### Shadows

##### Card Shadows
- **Main Card**: `shadow-lg` (0 10px 15px -3px rgba(0, 0, 0, 0.1))
- **Pricing Tier Cards (Yearly & Quarterly)**: 
  - Soft shadow: `0 2px 4px rgba(0, 0, 0, 0.05), 0 1px 2px rgba(0, 0, 0, 0.1)`
  - Creates subtle lift effect
- **Monthly Plan Card** (White background):
  - More pronounced shadow: `0 4px 6px rgba(0, 0, 0, 0.07), 0 2px 4px rgba(0, 0, 0, 0.06)`
  - Indicates selected/highlighted state

##### Tag Shadows
- **Best Value Tag**: 
  - Multi-layered glow effect: `0 2px 8px rgba(239, 68, 68, 0.4), 0 4px 12px rgba(251, 146, 60, 0.3), 0 0 0 1px rgba(99, 102, 241, 0.2)`
  - Red/orange glow from bottom-right edge
  - Blue border with subtle glow
- **50% OFF Tag**: 
  - Red shadow: `0 2px 4px rgba(239, 68, 68, 0.3)`

##### Button Shadow
- **Buy Now Button**: 
  - Multi-colored diffused glow matching gradient:
    - Purple glow: `0 4px 14px rgba(147, 51, 234, 0.39)`
    - Orange glow: `0 4px 14px rgba(249, 115, 22, 0.35)`
    - Base shadow: `0 8px 20px rgba(0, 0, 0, 0.12)`
  - Creates luminous, elevated appearance

## Spacing & Layout

### Container
- **Max Width**: `max-w-4xl` (896px)
- **Horizontal Padding**: `px-6` (24px)
- **Vertical Padding (Content)**: `py-12` (48px)
- **Vertical Padding (Banner)**: `py-4` (16px)

### Card
- **Padding**: `p-8` (32px)
- **Border Radius**: `rounded-xl` (12px)
- **Shadow**: `shadow-lg`

### Pricing Tiers
- **Spacing Between Tiers**: `space-y-4` (16px gap)
- **Tier Padding**: `p-6` (24px)
- **Top Padding (for tags)**: `pt-8` (32px) when tags are present
- **Border Radius**: `rounded-lg` (8px)
- **Gradient Border Width**: `p-[2px]` (2px padding for gradient effect)

### Typography Spacing
- **Title Margin Bottom**: `mb-8` (32px)
- **Price Container Margin Bottom**: `mb-2` (8px)
- **Payment Term Margin Top**: `mt-1` (4px)
- **Tiers Container Margin Bottom**: `mb-8` (32px)

## Components & Elements

### Header Banner
- Full width gradient banner
- Centered text
- White text on gradient background

### Pricing Card
- White background card
- Rounded corners with shadow
- Contains title, tiers, and button

### Pricing Tier
- **Yearly & Quarterly Plans**: Light gray background (`bg-gray-100`)
- **Monthly Plan**: White background (differentiates as selected)
- Rounded corners (`rounded-lg` - 8px)
- Soft shadows beneath each card
- Contains pricing information
- Original price struck through
- Discounted price prominently displayed
- Payment term centered below

### Best Value Tag
- Positioned absolutely at top-left
- White background with blue border (`#6366f1`)
- Pill-shaped with `rounded-full` corners
- **Rotated slightly**: `rotate(-2deg)` for dynamic appearance
- **Multi-layered glow effect**:
  - Red glow from bottom-right: `rgba(239, 68, 68, 0.4)`
  - Orange glow: `rgba(251, 146, 60, 0.3)`
  - Blue border glow: `rgba(99, 102, 241, 0.2)`
- Creates a "popping out" visual effect

### 50% OFF Tag
- Positioned absolutely at top-right
- Red background with white text
- Rounded corners

### Monthly Plan Gradient Border
- 2px gradient border using padding technique
- Blue to red gradient
- Wraps around light gray background

### Buy Now Button
- Full width within card
- Gradient background (purple to orange)
- **Pill-shaped**: `borderRadius: 9999px` (fully rounded)
- White bold text
- **Soft diffused glow** matching gradient colors
- Creates luminous, elevated appearance
- Hover effect (opacity change)

## Responsive Design

- **Banner Text**: Responsive sizing (`text-base md:text-lg`)
- **Container**: Max width with horizontal padding for mobile
- **Layout**: Stacks vertically on smaller screens

## Animation & Interactions

- **Button Hover**: Opacity transition (`hover:opacity-90 transition-opacity`)
- **Smooth transitions** for interactive elements

## Visual Effects

### Glow Effects
- **Best Value Tag**: Red/orange glow emanating from bottom-right edge
- **Buy Now Button**: Multi-colored diffused glow matching gradient colors
- Creates depth and visual interest

### Transform Effects
- **Best Value Tag**: Slight rotation (`-2deg`) for dynamic, organic feel

### Border Radius (Curves)
- **Tier Cards**: `rounded-lg` (8px) - moderately rounded
- **Tags**: `rounded-full` for pill-shaped appearance
- **Button**: `9999px` for fully rounded pill shape
- **Main Card**: `rounded-xl` (12px) - more pronounced rounding

### Footer
- Two lines of text below button
- "One subscription covers your whole team."
- "Unlimited content included" with green checkmark icon
- Checkmark icon in light gray square background
- Centered alignment

