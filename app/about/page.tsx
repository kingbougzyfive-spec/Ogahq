import Story from "../story";
export const metadata = { title: "About | Ogahq" };
export default function About() {
  return <Story eyebrow="About Ogahq" title="Property decisions should not depend on being there" intro="Ogahq is being built to help people at home and abroad find Nigerian property with clearer information." cta={["Start a request", "/find-property"]} steps={[["Clarity", "Show which checks are recorded."], ["Honesty", "No promise of title or returns."], ["Follow through", "Keep each request visible from first message to handover."]]} />;
}
