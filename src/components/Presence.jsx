import { usePresenceBeat } from "./presence";

// Renders nothing. It lets every page count as "active" on the home page.
export default function Presence() {
  usePresenceBeat();
  return null;
}
