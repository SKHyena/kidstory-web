import { redirect } from "next/navigation";
import { pictureBookGuidePath } from "@/content/guide/posts";

export default function GuidePage() {
  redirect(pictureBookGuidePath);
}
