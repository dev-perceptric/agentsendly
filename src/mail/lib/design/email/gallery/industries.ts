// The industries the template gallery sorts by.

export type Industry =
  | "general"
  | "saas"
  | "agency"
  | "consulting"
  | "legal"
  | "accounting"
  | "finance"
  | "insurance"
  | "real_estate"
  | "construction"
  | "solar"
  | "healthcare"
  | "wellness"
  | "fitness"
  | "education"
  | "ecommerce"
  | "manufacturing"
  | "logistics"
  | "automotive"
  | "hospitality"
  | "events"
  | "nonprofit"
  | "hr"
  | "it"
  | "beauty"
  | "food"
  | "creative"
  | "coaching"
  | "pets"
  | "faith"
  | "sports"
  | "government"
  | "media"
  | "retail"
  | "architecture"
  | "security"
  | "agriculture"
  | "personal";

export const INDUSTRIES: { value: Industry; label: string }[] = [
  { value: "general", label: "All industries" },
  { value: "saas", label: "SaaS and software" },
  { value: "agency", label: "Agencies" },
  { value: "consulting", label: "Consulting" },
  { value: "legal", label: "Legal" },
  { value: "accounting", label: "Accounting and tax" },
  { value: "finance", label: "Financial services" },
  { value: "insurance", label: "Insurance" },
  { value: "real_estate", label: "Real estate" },
  { value: "construction", label: "Construction and home services" },
  { value: "solar", label: "Solar and energy" },
  { value: "healthcare", label: "Healthcare" },
  { value: "wellness", label: "Dental, wellness and therapy" },
  { value: "fitness", label: "Fitness" },
  { value: "beauty", label: "Beauty and salons" },
  { value: "education", label: "Education and training" },
  { value: "ecommerce", label: "Ecommerce and retail" },
  { value: "manufacturing", label: "Manufacturing" },
  { value: "logistics", label: "Logistics and transport" },
  { value: "automotive", label: "Automotive" },
  { value: "hospitality", label: "Hospitality and travel" },
  { value: "events", label: "Events" },
  { value: "nonprofit", label: "Nonprofits" },
  { value: "hr", label: "HR and recruiting" },
  { value: "it", label: "IT services" },
  { value: "food", label: "Restaurants and food" },
  { value: "creative", label: "Photography and creative" },
  { value: "coaching", label: "Coaching" },
  { value: "pets", label: "Veterinary and pets" },
  { value: "faith", label: "Faith communities" },
  { value: "sports", label: "Sports clubs" },
  { value: "government", label: "Government and public" },
  { value: "media", label: "Media and publishing" },
  { value: "retail", label: "Retail stores" },
  { value: "architecture", label: "Architecture and design" },
  { value: "security", label: "Security" },
  { value: "agriculture", label: "Agriculture" },
  { value: "personal", label: "Personal" },
];
