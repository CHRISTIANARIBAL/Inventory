import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ThemeToggle from "./ThemeToggle";

test("theme follows OS on first visit and toggles + persists", async () => {
  localStorage.clear();
  window.matchMedia = () => ({ matches: true, addEventListener() {}, removeEventListener() {} });
  render(<ThemeToggle />);
  expect(document.documentElement.dataset.theme).toBe("dark");
  await userEvent.click(screen.getByRole("button", { name: "Light mode" }));
  expect(document.documentElement.dataset.theme).toBe("light");
  expect(localStorage.getItem("juj-theme")).toBe("light");
  expect(screen.getByRole("button", { name: "Dark mode" })).toHaveAttribute("aria-pressed", "false");
});

test("a saved choice wins over the OS setting", () => {
  localStorage.setItem("juj-theme", "light");
  window.matchMedia = () => ({ matches: true, addEventListener() {}, removeEventListener() {} });
  render(<ThemeToggle />);
  expect(document.documentElement.dataset.theme).toBe("light");
});
