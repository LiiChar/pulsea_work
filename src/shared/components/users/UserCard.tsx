import { useState } from "react";
import type { HTMLAttributes } from "react";
import { plans } from "../../api/api";
import type { User } from "../../types/user";
import { isMembershipActive, useClientStore } from "../../store/client";
import { formatDate } from "../../utils/date";

type UserCardProps = { user: User } & HTMLAttributes<HTMLDivElement>;

const getMemershipStatus = (user: User) => {
  if (!user.membership) 
    return { label: "Нет абонемента", color: "bg-gray-500" };

  const { endDate, visitsLeft } = user.membership;

  const isExpired = new Date(endDate) < new Date();

  if (visitsLeft === null) {
    return isExpired
      ? { label: "Истёк", color: "bg-red-500" }
      : { label: "Активен", color: "bg-green-500" };
  }

  if (visitsLeft <= 0) 
    return { label: "Занятия закончились", color: "bg-orange-500" };

  if (isExpired) 
    return { label: "Истёк", color: "bg-red-500" };

  return { label: "Активен", color: "bg-green-500" };
};


export const UserCard = ({ user, className, ...attr }: UserCardProps) => {
  const markVisit = useClientStore((s) => s.markVisit);
  const buyMembership = useClientStore((s) => s.buyMembership);

  const [selectedPlanId, setSelectedPlanId] = useState<number>(plans[0]?.id ?? 0);

  const plan = user.membership
    ? plans.find((p) => p.id === user.membership!.planId)
    : null;

  const status = getMemershipStatus(user);
  const active = isMembershipActive(user);

  const sortedVisits = [...user.visits].sort(
    (a, b) => new Date(b).getTime() - new Date(a).getTime()
  );

  return (
    <div
      {...attr}
      className={
        "flex flex-col gap-4 p-4 bg-secondary border border-border rounded-lg shadow-md " +
        (className ?? "")
      }
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="text-lg font-semibold">{user.name}</div>
          <div className="text-sm text-muted-foreground">{user.phone}</div>
        </div>

        <span className={`text-xs font-medium px-2 py-1 rounded-full ${status.color}`}>
          {status.label}
        </span>
      </div>

      {user.membership ? (
        <div className="flex flex-col gap-1 text-sm border-t border-border pt-2">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Тариф</span>
            <span className="font-medium">{plan?.title}</span>
          </div>

          <div className="flex justify-between">
            <span className="text-muted-foreground">Остаток занятий</span>
            <span className="font-medium">
              {user.membership.visitsLeft === null
                ? "Безлимит"
                : `${user.membership.visitsLeft} из ${plan?.visits}`}
            </span>
          </div>

          <div className="flex justify-between">
            <span className="text-muted-foreground">Действует до</span>
            <span className="font-medium">{formatDate(user.membership.endDate)}</span>
          </div>
        </div>
      ) : (
        <div className="text-sm text-muted-foreground border-t border-border pt-2">
          Абонемент не оформлен
        </div>
      )}

      <div className="flex flex-col gap-2 border-t border-border pt-2">
        <button
        disabled={!active}
          onClick={() => markVisit(user.id)}
          className={
            "w-full px-3 py-2 rounded-lg font-medium transition-colors " +
            (active
              ? "bg-primary text-primary-foreground hover:opacity-90"
              : "bg-muted text-muted-foreground cursor-not-allowed")
          }
        >
          Отметить посещение
        </button>

        {
          !active && (
            <div className="text-sm text-muted-foreground text-center">
              Нет активного абонемента
            </div>
          )
        }

        {!active && (
          <div className="flex flex-col gap-2 mt-1">
            <select
              value={selectedPlanId}
              onChange={(e) => setSelectedPlanId(Number(e.target.value))}
              className="border border-border rounded-lg p-2 bg-background text-sm"
            >
              {plans.map((p) => (
                <option key={p.id} value={p.id} className="hover:text-primary">
                  {p.title} - {p.days} дн. - {p.price}
                </option>
              ))}
            </select>

            <button
              onClick={() => buyMembership(user.id, selectedPlanId)}
              className="w-full px-3 py-2 rounded-lg bg-primary"
            >
              Продать
            </button>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-1 border-t border-border pt-2">
        <div className="text-sm font-semibold">История посещений</div>
        {sortedVisits.length > 0 ? (
          <ul className="flex flex-col gap-1 text-sm  overflow-y-auto">
            {sortedVisits.map((visit, idx) => (
              <li key={`${visit}-${idx}`} className="text-muted-foreground">
                {formatDate(visit)}
              </li>
            ))}
          </ul>
        ) : (
          <div className="text-sm text-muted-foreground">Посещений пока нет</div>
        )}
      </div>
    </div>
  );
};