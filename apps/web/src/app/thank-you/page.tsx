import ThankYou from "@/components/pages/thank-you/ThankYou";
import { THANK_YOU_PATH } from "@/config/site";
import { pageMetadata } from "@/lib/seo";
import "@/styles/pages/thank-you.scss";

export const metadata = pageMetadata({
  title: "Thank you",
  description: "Your note to MTM is on its way. Here is what happens next, and where to look around in the meantime.",
  path: THANK_YOU_PATH,
  image: "contact",
  hidden: true,
});

export default function ThankYouPage() {
  return (
    <main id="main">
      <ThankYou />
    </main>
  );
}
