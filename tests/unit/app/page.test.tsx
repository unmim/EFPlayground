import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import HomePage, { metadata } from "@/app/page";

describe("HomePage", () => {
  it("provides clear page metadata", () => {
    expect(metadata.title).toBe("Email Failover Playground");
  });

  it("renders the simulation-first product introduction", () => {
    render(<HomePage />);

    expect(
      screen.getByRole("heading", { name: "See exactly when email failover is safe." }),
    ).toBeInTheDocument();
    expect(screen.getByRole("note", { name: "Simulation safety notice" })).toHaveTextContent(
      "No accounts, credentials, network calls, or real email delivery.",
    );
  });
});
