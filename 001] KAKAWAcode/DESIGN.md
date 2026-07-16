---
name: Artisan Chocolate Editorial
colors:
  surface: '#fff8f6'
  surface-dim: '#dfd9d7'
  surface-bright: '#fff8f6'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f9f2f0'
  surface-container: '#f3ecea'
  surface-container-high: '#eee7e5'
  surface-container-highest: '#e8e1df'
  on-surface: '#1d1b1a'
  on-surface-variant: '#4f4540'
  inverse-surface: '#33302f'
  inverse-on-surface: '#f6efed'
  outline: '#81756f'
  outline-variant: '#d3c3bd'
  surface-tint: '#705a4f'
  primary: '#25160e'
  on-primary: '#ffffff'
  primary-container: '#3c2a21'
  on-primary-container: '#aa9084'
  inverse-primary: '#dec1b3'
  secondary: '#755841'
  on-secondary: '#ffffff'
  secondary-container: '#fdd5b8'
  on-secondary-container: '#785b44'
  tertiary: '#1d1912'
  on-tertiary: '#ffffff'
  tertiary-container: '#322d26'
  on-tertiary-container: '#9c948a'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#fbdcce'
  primary-fixed-dim: '#dec1b3'
  on-primary-fixed: '#281810'
  on-primary-fixed-variant: '#574238'
  secondary-fixed: '#ffdcc2'
  secondary-fixed-dim: '#e5bfa3'
  on-secondary-fixed: '#2b1705'
  on-secondary-fixed-variant: '#5b412c'
  tertiary-fixed: '#ebe1d6'
  tertiary-fixed-dim: '#cec5bb'
  on-tertiary-fixed: '#1f1b14'
  on-tertiary-fixed-variant: '#4c463e'
  background: '#fff8f6'
  on-background: '#1d1b1a'
  surface-variant: '#e8e1df'
typography:
  display-lg:
    fontFamily: Libre Caslon Text
    fontSize: 64px
    fontWeight: '400'
    lineHeight: 72px
    letterSpacing: -0.02em
  display-md:
    fontFamily: Libre Caslon Text
    fontSize: 48px
    fontWeight: '400'
    lineHeight: 56px
    letterSpacing: -0.01em
  headline-lg:
    fontFamily: Libre Caslon Text
    fontSize: 32px
    fontWeight: '400'
    lineHeight: 40px
  headline-md:
    fontFamily: Libre Caslon Text
    fontSize: 24px
    fontWeight: '400'
    lineHeight: 32px
  body-lg:
    fontFamily: Work Sans
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Work Sans
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  label-lg:
    fontFamily: Work Sans
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 20px
    letterSpacing: 0.05em
  label-sm:
    fontFamily: Work Sans
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.08em
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  container-max: 1280px
  gutter: 32px
  margin: 64px
  stack-sm: 8px
  stack-md: 16px
  stack-lg: 32px
  stack-xl: 64px
---

## Brand & Style
The design system is built to evoke the sensory experience of premium chocolate—rich, textured, and deeply sophisticated. It targets discerning enthusiasts and gift buyers who value craftsmanship and origin stories. 

The visual style is **Modern Editorial**, blending the high-end aesthetic of luxury fashion magazines with the functional clarity of a modern media hub. The interface prioritizes immersive, high-resolution photography of chocolate textures, ingredients, and packaging. The emotional response should be one of "approachable luxury": professional and authoritative in its curation, yet warm and inviting in its presentation. Expect generous whitespace to allow products to breathe and a focus on rhythmic typography that guides the reader through complex culinary narratives.

## Colors
The palette is rooted in the organic tones of the cacao bean and the refining process. 

- **Primary (#3C2A21):** A rich, dark chocolate used for primary headings, navigation, and high-impact UI elements to establish authority.
- **Secondary (#634832):** A warm cocoa for subheadings and interactive states, providing depth without the harshness of black.
- **Tertiary (#F5EBE0):** A creamy beige used for large surface areas and background sections to provide a soft, paper-like quality that is easier on the eyes than pure white.
- **Deep Amber (#D4A373):** Used sparingly as an accent for call-to-actions, badges, and highlights, mimicking the golden foil or honey-like inclusions in artisan bars.
- **Neutral Surface (#FDFBF9):** A nearly-white off-white for the main content areas to maintain high contrast for readability while keeping the warmth of the brand.

## Typography
The typographic hierarchy relies on the tension between a literary serif and a functional sans-serif.

**Libre Caslon Text** is used for all headlines and display text. Its historical weight and elegant curves provide the "Artisan" feel necessary for a premium media portal. Use it for article titles, section headers, and quotes.

**Work Sans** serves as the utilitarian workhorse for body copy and UI labels. It is chosen for its exceptional legibility and neutral character, ensuring that long-form articles about cacao origins are comfortable to read. Labels and small metadata should use the Medium or SemiBold weights with increased letter spacing to maintain a clean, organized look in data-heavy areas.

## Layout & Spacing
The layout follows a **Fixed Grid** philosophy on desktop to maintain the intentionality of a printed magazine. The content is centered within a 1280px container, utilizing a 12-column grid.

- **Margins & Gutters:** Generous 32px gutters and 64px outer margins create a sense of luxury and calm. 
- **Vertical Rhythm:** Spacing is defined in multiples of 8px. Use `stack-xl` (64px) to separate major sections, and `stack-lg` (32px) for related content blocks.
- **Asymmetry:** Occasionally break the grid with "feature" images that span 8 columns while text spans 4, or vice versa, to create visual interest in editorial layouts.

## Elevation & Depth
Depth is created through **Tonal Layers** and **Refined Borders** rather than aggressive shadows.

- **Surface Tiers:** Use the Creamy Beige (#F5EBE0) as a secondary background layer to lift content blocks off the primary Neutral Surface.
- **Borders:** Define structure with thin (1px) solid borders using a low-opacity version of the Secondary color (#634832 at 20%). This mimics the look of high-quality stationery.
- **Shadows:** Use only one "Ambient" shadow style for floating elements like dropdowns or hover-state cards: `0px 4px 20px rgba(60, 42, 33, 0.08)`. This shadow should be soft and tinted with the primary chocolate hue to avoid a "muddy" appearance.

## Shapes
The shape language is **Soft (0.25rem)**. This subtle rounding removes the clinical sharpness of a digital interface while maintaining the structured, professional feel of an editorial brand.

- **Small elements (Buttons, Inputs):** 4px radius.
- **Medium elements (Cards, Modals):** 8px radius.
- **Image containers:** 4px radius to keep the focus on the photography without making the edges feel sharp.

## Components
- **Buttons:** Primary buttons use the Primary Chocolate background with White text. Secondary buttons use a Deep Amber border with matching text. All buttons should have a high horizontal padding (24px) for a wide, premium look.
- **Cards:** Editorial cards feature full-bleed imagery at the top with text content on a Neutral Surface below. Use a thin 1px border. On hover, the image should subtly scale (1.05x) and the border color should darken.
- **Lists:** Use custom list markers—small Deep Amber diamonds or squares—instead of standard bullets to reinforce the "artisan" personality.
- **Input Fields:** Minimalist design with only a bottom border (2px) in Warm Cocoa that changes to Deep Amber on focus. Labels should use `label-sm` (uppercase) positioned above the field.
- **Chips/Tags:** Used for "Origin" or "Flavor Note" categories. These should have a Creamy Beige background and Secondary Cocoa text, using a 2px radius for a slightly more architectural feel.
- **Quote Blocks:** Large-scale serif text with a Deep Amber vertical accent bar on the left to highlight expert insights or grower testimonials.