import Link from "next/link";
import { Button } from "@/components/Button";

export default function NotFound() {
  return (
    <section className="wrap" style={{ padding: "80px 0 40px" }}>
      <div className="label">404</div>
      <h1 style={{ fontSize: "clamp(40px, 7vw, 72px)", letterSpacing: "-0.04em", lineHeight: 1, margin: "12px 0 20px", fontWeight: 600 }}>
        This page does not exist.
      </h1>
      <p style={{ fontSize: 18, marginBottom: 24 }}>
        The work is on the <Link href="/" style={{ textDecoration: "underline" }}>home page</Link> and under{" "}
        <Link href="/areas/" style={{ textDecoration: "underline" }}>areas</Link>.
      </p>
      <Button href="/">Back to the home page</Button>
    </section>
  );
}
