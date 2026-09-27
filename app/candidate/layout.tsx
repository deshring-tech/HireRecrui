import type { Metadata } from "next";

// The page itself is a client component, so its title lives here.
export const metadata: Metadata = {
  title: "Build your profile",
  description:
    "Turn your resume into one interactive link you can send to any employer — and see when they open it. Free, no account needed.",
};

export default function CandidateLayout({ children }: { children: React.ReactNode }) {
  return children;
}
