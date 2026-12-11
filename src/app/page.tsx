import { LiveHome } from "@/components/live-home";
import { PrelaunchHome } from "@/components/prelaunch-home";
import { databaseConfigured } from "@/lib/db/available";
import { isPrelaunch } from "@/lib/site";

export default function HomePage() {
  return isPrelaunch() ? <PrelaunchHome waitlist={databaseConfigured()} /> : <LiveHome />;
}
