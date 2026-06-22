"use client";

import { deleteUserAction } from "@/lib/actions";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";

export function DeleteUserButton({
  userId,
  userName,
}: {
  userId: string;
  userName: string;
}) {
  async function handleDelete() {
    if (confirm(`Удалить сотрудника «${userName}»?`)) {
      await deleteUserAction(userId);
    }
  }

  return (
    <Button variant="ghost" size="sm" onClick={handleDelete}>
      <Trash2 className="h-4 w-4 text-red-400" />
    </Button>
  );
}
