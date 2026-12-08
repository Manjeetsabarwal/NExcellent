import { useEffect } from "react";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/student/login")({ component: LegacyLoginRedirect });

function LegacyLoginRedirect() {
  useEffect(() => {
    const query = window.location.search;
    window.location.replace(`/internship/login${query}`);
  }, []);
  return <main className="grid min-h-screen place-items-center bg-background text-sm text-muted-foreground">Opening the NCPL internship login…</main>;
}
