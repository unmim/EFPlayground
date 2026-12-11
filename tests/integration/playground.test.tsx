import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Playground } from "@/features/playground/Playground";
import { PREFERENCES_STORAGE_KEY } from "@/lib/storage/preferences";

describe("Playground", () => {
  it("runs the primary-success scenario and shows a simulated result", () => {
    render(<Playground />);

    fireEvent.click(screen.getByRole("button", { name: "Run simulation" }));

    const result = screen.getByRole("region", { name: "Simulation result" });
    expect(within(result).getByRole("status")).toHaveTextContent("Simulated success");
    expect(within(result).getByText("1 attempt")).toBeInTheDocument();
    expect(within(result).getByText("Northstar Mail")).toBeInTheDocument();
  });

  it("shows the fallback attempt sequence for a definitive failure", () => {
    render(<Playground />);

    fireEvent.change(screen.getByLabelText("Simulated scenario"), {
      target: { value: "fallback-success" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Run simulation" }));

    const result = screen.getByRole("region", { name: "Simulation result" });
    expect(within(result).getByText("2 attempts")).toBeInTheDocument();
    expect(within(result).getByText("Northstar Mail")).toBeInTheDocument();
    expect(within(result).getByText("Beacon Send")).toBeInTheDocument();
    expect(within(result).getAllByText(/fallback to the next provider is safe/i)).toHaveLength(1);
  });

  it("changes provider priority with the move controls", () => {
    render(<Playground />);

    fireEvent.click(screen.getByRole("button", { name: "Move Beacon Send earlier" }));

    const providerList = screen.getByRole("list", { name: "Provider priority order" });
    const firstProvider = within(providerList).getAllByRole("listitem")[0];
    expect(firstProvider).toHaveTextContent("Beacon Send");
    expect(firstProvider).toHaveTextContent("Priority 1");
  });

  it("skips a disabled provider", () => {
    render(<Playground />);

    fireEvent.click(screen.getByRole("checkbox", { name: "Enable Northstar Mail" }));
    fireEvent.click(screen.getByRole("button", { name: "Run simulation" }));

    const result = screen.getByRole("region", { name: "Simulation result" });
    expect(within(result).queryByText("Northstar Mail")).not.toBeInTheDocument();
    expect(within(result).getByText("Beacon Send")).toBeInTheDocument();
  });

  it("stops after one attempt when acceptance is ambiguous", () => {
    render(<Playground />);

    fireEvent.change(screen.getByLabelText("Simulated scenario"), {
      target: { value: "primary-ambiguous" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Run simulation" }));

    const result = screen.getByRole("region", { name: "Simulation result" });
    expect(within(result).getByText("Simulated ambiguous outcome")).toBeInTheDocument();
    expect(within(result).getByText("1 attempt")).toBeInTheDocument();
    expect(within(result).getByRole("status")).toHaveTextContent(/duplicate delivery/i);
    expect(within(result).queryByText("Beacon Send")).not.toBeInTheDocument();
  });

  it("resets the scenario and clears the current result", () => {
    render(<Playground />);

    fireEvent.click(screen.getByRole("button", { name: "Run simulation" }));
    expect(screen.getByRole("status")).toHaveTextContent("Simulated success");

    fireEvent.click(screen.getByRole("button", { name: "Reset playground" }));

    expect(screen.queryByText("Simulated success")).not.toBeInTheDocument();
    expect(screen.getByText(/Run a scenario to see/)).toBeInTheDocument();
  });

  it("clears only EFPlayground's local preferences", async () => {
    window.localStorage.setItem("unrelated", "keep");
    render(<Playground />);

    await waitFor(() =>
      expect(window.localStorage.getItem(PREFERENCES_STORAGE_KEY)).not.toBeNull(),
    );
    fireEvent.click(screen.getByRole("button", { name: "Clear local data" }));

    await waitFor(() => expect(window.localStorage.getItem(PREFERENCES_STORAGE_KEY)).toBeNull());
    expect(window.localStorage.getItem("unrelated")).toBe("keep");
  });
});
