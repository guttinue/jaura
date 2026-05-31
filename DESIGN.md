# Design System Document

## 1. Overview & Creative North Star
The visual identity of this design system is anchored by a Creative North Star titled **"The Sovereign Deep."** This concept moves away from the flat, utilitarian nature of standard corporate dashboards and instead embraces a high-end, editorial aesthetic defined by tonal depth, light-emittance, and "structured atmosphere." 

Rather than relying on rigid grids and harsh borders, this design system utilizes **intentional asymmetry** and **layered luminosity**. We treat the interface as a dark, expansive digital space where critical data surfaces like illuminated objects in a deep-sea environment. By breaking the standard "box-on-box" layout with varying card sizes, expansive negative space, and glass-like components, we create a platform for Valcann that feels both authoritative and cutting-edge.

---

## 2. Colors
Our palette is a sophisticated interplay of deep charcols and oceanic navies, punctuated by high-chroma accent colors that act as "light sources" within the dark environment.

### The Palette
- **Primary Focus:** `primary` (#85adff) and `primary_container` (#6e9fff) provide the vibrant blue core.
- **The Foundation:** `background` (#060e20) and `surface` (#060e20) are the deepest anchors.
- **Accents:** `tertiary` (#9bffce) for success/done states and `error` (#ff716c) for critical/suspended alerts.

### The "No-Line" Rule
**Borders are strictly prohibited for sectioning.** To define a section or a functional area, designers must use background color shifts. For instance, a `surface_container_low` section should sit against a `surface` background. The change in hex value provides all the separation necessary. 1px solid lines create visual noise; tonal shifts create elegance.

### Surface Hierarchy & Nesting
Treat the UI as a physical stack of semi-transparent layers:
1.  **Base:** `surface` (#060e20)
2.  **Low Elevation:** `surface_container_low` (#091328)
3.  **Mid Elevation:** `surface_container` (#0f1930)
4.  **High Elevation:** `surface_container_highest` (#192540)
*Nesting Example:* A high-priority analytics card (`surface_container_highest`) should reside inside a general data section (`surface_container_low`).

### The "Glass & Gradient" Rule
To elevate the "out-of-the-box" feel, use **Glassmorphism** for floating elements (e.g., Modals, Tooltips, or Navigation Overlays). Apply a semi-transparent `surface_variant` with a 12px-20px backdrop-blur. For primary CTAs, use a subtle linear gradient from `primary` to `primary_dim` to provide a sense of "soul" and professional polish.

---

## 3. Typography
We use **Inter** as our typographic workhorse. The system relies on extreme scale contrast to create an editorial feel.

- **Display Scale:** Use `display-lg` (3.5rem) and `display-md` (2.75rem) with tight letter-spacing (-0.02em) for high-impact hero headings and primary metrics.
- **Professional Authority:** Headlines (`headline-lg`) should be used sparingly to define major modules. 
- **The Information Layer:** Titles and Labels use `title-sm` and `label-md`. Ensure labels for status indicators use `on_surface_variant` (#a3aac4) to keep them secondary to the data.

The hierarchy is designed to guide the eye: Large displays for the "What," followed by clean body text for the "How."

---

## 4. Elevation & Depth
Depth in this design system is achieved through **Tonal Layering**, not structural geometry.

- **The Layering Principle:** Softness is key. Place a `surface_container_lowest` card on a `surface_container_low` section. This creates a "recessed" or "inset" look that feels integrated into the interface.
- **Ambient Shadows:** Shadows are rarely used, but when necessary for floating objects, they must be ultra-diffused. Use a blur of 30px-50px with an opacity of 6% using a tinted version of `on_surface`. It should feel like an ambient glow rather than a drop shadow.
- **The "Ghost Border" Fallback:** If a container requires a border for accessibility, use a "Ghost Border": the `outline_variant` (#40485d) at **15% opacity**. Never use 100% opaque outlines.
- **Glassmorphism:** Use `surface_bright` with a 60% opacity and a `backdrop-filter: blur(16px)` to create high-end, layered surfaces that allow the deep navy background to bleed through softly.

---

## 5. Components

### Buttons
- **Primary:** Gradient fill (`primary` to `primary_dim`), `on_primary` text, `md` (0.75rem) rounded corners.
- **Secondary:** `secondary_container` fill with `on_secondary_container` text.
- **Tertiary:** No fill, `primary` text, subtle `primary` glow on hover.

### Cards & Lists
- **Rule:** Forbid divider lines.
- **Structure:** Use vertical whitespace (Spacing Scale `6` or `8`) to separate list items. Cards should use `surface_container` with `xl` (1.5rem) corners for a modern, friendly feel.

### Status Indicators (Chips)
- **Done:** `tertiary_container` with `on_tertiary_container` text.
- **Suspended/Error:** `error_container` with `on_error_container` text.
- **Layout:** Chips should use `full` (9999px) roundedness to contrast against the `xl` corners of the parent cards.

### Input Fields
- Use `surface_container_highest` for the field background.
- Focus state: A subtle "Ghost Border" using `primary` at 40% opacity. No harsh outlines.

### Analytics Gauges (Custom Component)
- Utilize the `primary_fixed` color for active data paths and `surface_variant` for empty tracks. Avoid standard thin lines; use thick, rounded strokes (`md` scale) for a premium dashboard feel.

---

## 6. Do's and Don'ts

### Do
- **Do** embrace negative space. High-end editorial design requires room to breathe.
- **Do** use `on_surface_variant` for all secondary information to reduce cognitive load.
- **Do** ensure all interaction states (hover, active) use a subtle brightness increase rather than a color change to maintain tonal consistency.

### Don't
- **Don't** use pure white (#FFFFFF) for text. Use `on_surface` (#dee5ff) to prevent eye strain in dark mode.
- **Don't** use 1px solid borders to separate cards or sections.
- **Don't** use standard "Drop Shadows." Only use the "Ambient Glow" method described in Section 4.
- **Don't** cram data. If a card feels full, use a "View More" transition or a nested navigation pattern.