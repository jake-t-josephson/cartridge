/**
 * The words every Cartridge component shares. A prop with one of these names
 * always means the same thing. `vocabulary.test.ts` fails if a component drifts.
 */

/** What something means. Never use it for decoration. */
export type Tone = "neutral" | "info" | "success" | "warning" | "danger";

/** The tones an action can have. */
export type ActionTone = Extract<Tone, "neutral" | "danger">;

/** How strong something looks, from most to least. */
export type Variant = "solid" | "outline" | "ghost" | "link";

/** How big something is. */
export type Size = "sm" | "md" | "lg";
