import { Children, isValidElement, type ReactNode } from "react";

/**
 * Bọc ô checkbox của task-list GFM và phần chữ đi kèm trong <label>
 * để checkbox có nhãn (axe: "label"). Danh sách lồng bên trong giữ ngoài label.
 */
export function taskItem(children: ReactNode): ReactNode {
  const items = Children.toArray(children);
  const isList = (c: ReactNode) => isValidElement(c) && (c.type === "ul" || c.type === "ol");
  const firstList = items.findIndex(isList);
  const head = firstList === -1 ? items : items.slice(0, firstList);
  const tail = firstList === -1 ? [] : items.slice(firstList);
  return (
    <>
      <label>{head}</label>
      {tail}
    </>
  );
}
