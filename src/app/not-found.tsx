// Any unknown address or wrong invite code lands here (HTTP 404), with no event details.
import { GenericNotice } from "@/components/GenericNotice";

export default function NotFound() {
  return <GenericNotice />;
}
