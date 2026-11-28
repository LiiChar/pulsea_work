import type { HTMLAttributes } from "react";
import type { User } from "../../types/user";

type UserItemProps = {
  user: User;
} & HTMLAttributes<HTMLDivElement>;

export const UserItem = ({ user, className, ...attr }: UserItemProps) => {
  return (
    <div
      {...attr}
      className={
        "flex flex-col bg-secondary gap-1 p-3 rounded-lg border cursor-pointer transition-colors " +
        (className ?? "")
      }
    >
      <div className="font-medium">{user.name}</div>
      <div className="text-sm text-muted-foreground">{user.phone}</div>
    </div>
  );
};