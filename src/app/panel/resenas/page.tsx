import { notFound } from "next/navigation";
import { REVIEWS } from "@/lib/flags";
import { PanelReviews } from "./view";

export default function PanelReviewsPage() {
  if (!REVIEWS) notFound();
  return <PanelReviews />;
}
