import { redirect } from "next/navigation";

export default function EventSingularRedirect() {
  redirect("/events");
}
