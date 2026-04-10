# Phase 6.1 - UI Specification (Dark Mode)

## Theme Philosophy

- Dark-first UI
- Green = primary action + positive state
- Blue = informational / secondary action
- Minimal contrast fatigue
- High readability

---

## Color System

### Base Backgrounds

- Primary Background: #031314
- Secondary Background: #052224

---

### Surfaces / Cards

- Card Background: #052224
- Elevated Surface: #0E3E3E

---

### Text Colors

- Primary Text: #E6F7F5 (soft white for dark mode)
- Secondary Text: #93B7B5
- Muted Text: #6B8F8C

---

### Brand Colors

- Main Green: #00D09E
- Green Accent (bars/cards): #0E3E3E

---

### Action Colors

- Light Blue: #6DB6FE
- Blue: #3299FF
- Ocean Blue: #0068FF

---

### Status Colors

- SAFE → #00D09E
- WARNING → #6DB6FE
- OVERSPEND → #3299FF

---

## Typography

- Font: System default (later can switch to Inter)
- Headings: Bold
- Body: Regular
- Numbers: Semi-bold (important for finance)

---

## Login Screen

### Layout

Full screen dark background (#031314)

#### Top Section

- Centered Logo (green)
- App Name: AviMoney
- Text color: Primary Text

#### Bottom Card

- Background: #052224
- Rounded corners (large radius)

---

### Elements

#### Google Login Button (Primary)

- Background: #00D09E
- Text: #031314 (dark contrast)
- Rounded
- Full width

---

#### Secondary Button (Optional)

- Background: #0E3E3E
- Text: Primary Text

---

## Buttons

### Primary Button

- Background: #00D09E
- Text: #031314
- Border Radius: large
- Elevation: minimal

---

### Secondary Button

- Background: #0E3E3E
- Text: #E6F7F5

---

### Info Buttons

- Light Blue: #6DB6FE
- Blue: #3299FF
- Ocean Blue: #0068FF

---

## Input Fields

- Background: #0E3E3E
- Text: #E6F7F5
- Placeholder: #6B8F8C
- Border: none
- Rounded corners

---

## Navigation Bar (Bottom Tabs)

- Background: #031314
- Border Top: subtle (#052224)

---

### Tab States

Inactive:
- Icon: #6B8F8C
- Text: #6B8F8C

Active:
- Icon: #00D09E
- Text: #00D09E

---

## Icons

- Default: #93B7B5
- Active: #00D09E

---

## Cards

- Background: #052224
- Rounded corners
- Padding: medium
- No heavy shadows (dark UI prefers flat surfaces)

---

## Progress Bars

- Background: #0E3E3E
- Fill: #00D09E

---

## General Rules

- Avoid pure white (#FFFFFF)
- Maintain contrast ratio for readability
- Use green sparingly → only for key actions/data
- Avoid clutter — keep UI breathable