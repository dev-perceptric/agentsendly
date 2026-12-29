"use client";

import { ToolIntro as Intro } from "@/components/ToolIntro";
import { FIGURE, type DrawingKind } from "./Drawing";

/** The app's first screen of a tool, by the name of its drawing. */
export function ToolIntro({ title, lead, action, drawing }: { title: string; lead?: string; action?: React.ReactNode; drawing: DrawingKind }) {
  return <Intro figure={FIGURE[drawing]} title={title} lead={lead} action={action} />;
}
