import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ConfirmDialog from "./ConfirmDialog";

function setup() {
  const onCancel = vi.fn();
  const onConfirm = vi.fn();
  render(<ConfirmDialog open title="Delete it?" confirmLabel="Delete" onConfirm={onConfirm} onCancel={onCancel} />);
  return { onCancel, onConfirm };
}

test("focus starts on Cancel and Esc cancels", async () => {
  const { onCancel } = setup();
  expect(screen.getByRole("button", { name: "Cancel" })).toHaveFocus();
  await userEvent.keyboard("{Escape}");
  expect(onCancel).toHaveBeenCalled();
});

test("Tab stays inside the dialog", async () => {
  setup();
  await userEvent.tab();
  expect(screen.getByRole("button", { name: "Delete" })).toHaveFocus();
  await userEvent.tab();
  expect(screen.getByRole("button", { name: "Cancel" })).toHaveFocus();
  await userEvent.tab({ shift: true });
  expect(screen.getByRole("button", { name: "Delete" })).toHaveFocus();
});
