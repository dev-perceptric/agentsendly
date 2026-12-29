import { Loader } from "@/components/Loader";

/** Loading, in the middle of whatever is on its way. */
export function Throbber({ label = "Loading" }: { label?: string }) {
  return (
    <span role="status" aria-label={label} className="text-ink">
      <Loader />
    </span>
  );
}
