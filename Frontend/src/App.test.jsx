import { render, screen } from "@testing-library/react";
import App from "./App";

test("redirects / to products and shows the main nav", async () => {
  window.history.pushState({}, "", "/");
  render(<App />);
  expect(await screen.findByRole("link", { name: "Products" })).toHaveAttribute("aria-current", "page");
  expect(screen.getByRole("link", { name: "Categories" })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Suppliers" })).toBeInTheDocument();
  expect(screen.getByText("Purchase orders")).toHaveAttribute("title", "Not in the backend yet");
});
