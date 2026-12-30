// What the blog knows about one tool's price.
export type Tool = {
  name: string;
  /** The page a reader lands on from "Visit". */
  site: string;
  pricing: string;
  /** The first paid price, in one line. */
  price: string;
  free: string;
  /** What 50,000 emails cost in a month, for the ones that sell email by the number. */
  at50k?: string;
  plans: string[];
};
