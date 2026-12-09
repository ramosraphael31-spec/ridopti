import { LiveHome } from "@/components/live-home";
import { PrelaunchHome } from "@/components/prelaunch-home";
import { isPrelaunch } from "@/lib/site";

export default function HomePage() {
  return isPrelaunch() ? <PrelaunchHome /> : <LiveHome />;
}
