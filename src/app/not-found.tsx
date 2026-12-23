import { TLink } from "@/components/interactions/TLink";
export default function NotFound() {
  return (
    <section className="chapter theme-dark" style={{ minHeight: "100svh", display: "grid", alignContent: "center" }}>
      <div className="wrap">
        <p className="mono mute">404</p>
        <h1 className="display h2">This step<br /><span className="serif">doesn’t exist.</span></h1>
        <p style={{ marginTop: 32 }}><TLink href="/" className="btn">Back to the start</TLink></p>
      </div>
    </section>
  );
}
