# Design Guidelines: Realtime Voice AI Agent

## Design Approach

**System**: Fluent Design principles with enterprise SaaS aesthetics (Microsoft Teams/Linear-inspired)
- Clean, utility-focused interface prioritizing functionality
- Professional restraint with purposeful micro-interactions
- Enterprise-grade polish without decorative excess

---

## Layout System

**Spacing Primitives**: Tailwind units of 2, 4, 6, 8, 12, 16, 24
- Consistent rhythm throughout interface
- Generous padding for touch targets (min 12 on buttons)

**Main Layout**:
- Centered card interface (max-w-2xl)
- Full viewport height with vertical centering
- Symmetrical padding: px-6 md:px-8
- Card elevation with subtle shadow

---

## Typography Hierarchy

**Font Stack**: Inter or system-ui for clarity
- Hero/Status: text-3xl md:text-4xl, font-semibold, tracking-tight
- Section Headers: text-xl md:text-2xl, font-medium
- Body Text: text-base, font-normal, leading-relaxed
- Transcripts: text-sm, font-normal, leading-normal
- Labels/Status: text-xs md:text-sm, font-medium, uppercase, tracking-wide

---

## Component Library

### Main Voice Interface Card
- Rounded corners: rounded-2xl
- Internal padding: p-8 md:p-12
- Drop shadow for depth
- Centered content alignment

### Microphone Control
- **Large Circular Button**:
  - Size: w-24 h-24 md:w-32 h-32
  - Rounded: rounded-full
  - Center icon (Heroicons microphone)
  - Smooth scale animation on press
  - Pulsing effect when active listening

### Status Indicator
- **Prominent Display**:
  - Text directly above mic button
  - States: "Ready" | "Listening..." | "Thinking..." | "Speaking..."
  - Animated dot prefix for active states
  - Transition between states: duration-300

### Transcript Display
- **Scrollable Message Container**:
  - Max height: max-h-96
  - Overflow: overflow-y-auto
  - Custom scrollbar styling
  - Message bubbles:
    - User messages: Aligned right, rounded-2xl rounded-br-sm
    - AI responses: Aligned left, rounded-2xl rounded-bl-sm
    - Padding: px-4 py-3
    - Spacing between: space-y-4
    - Timestamp: text-xs, opacity-70

### Audio Visualization (Optional Enhancement)
- **Waveform or Level Meter**:
  - Animated bars showing input/output levels
  - Height: h-16
  - Positioned below status, above transcript

---

## Interaction Patterns

**Microphone Button**:
- Idle: Default state with icon
- Active: Pulsing animation, icon change to stop
- Disabled: Reduced opacity (opacity-50), cursor-not-allowed
- Transition: all durations at 200ms

**Status Transitions**:
- Fade between states: transition-opacity duration-300
- Smooth text changes without layout shift

**Auto-scroll Transcript**:
- New messages auto-scroll to bottom
- Smooth scroll behavior

---

## Icons

**Library**: Heroicons (outline for inactive, solid for active states)
- Microphone icon
- Stop/pause icons
- User/bot avatars for transcript
- Status indicators (dot animations)

---

## Accessibility

- Focus rings on all interactive elements (ring-2 ring-offset-2)
- ARIA labels for mic button states
- Screen reader announcements for status changes
- Keyboard navigation support (Space/Enter to activate mic)
- High contrast text ratios throughout
- Skip to transcript link for keyboard users

---

## Responsive Behavior

**Mobile (< 768px)**:
- Full width card with horizontal padding
- Mic button: w-20 h-20
- Reduced text sizes
- Single column transcript

**Desktop (≥ 768px)**:
- Centered card layout
- Larger mic button and text
- Enhanced spacing

---

## Animation Budget

**Strategic Use**:
- Mic button pulse (listening state only)
- Status fade transitions
- Message appearance (slide-up + fade)
- Auto-scroll smooth behavior
- **NO**: Background animations, decorative effects

---

## Images

**NO hero image** - This is a focused utility interface. The centered card design is the hero element itself, with the microphone button as the visual focal point.