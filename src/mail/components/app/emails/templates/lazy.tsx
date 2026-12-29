"use client";

// The email template screens, loaded when they're first shown: the templates and their words stay out of the pages
// that can open them.

import dynamic from "next/dynamic";

export const TemplateGallery = dynamic(() => import("./TemplateGallery").then((m) => m.TemplateGallery), { ssr: false });
