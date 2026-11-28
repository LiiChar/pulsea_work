import { create } from "zustand";
import type { User } from "../types/user";
import { clients, plans } from "../api/api";
import { persist, createJSONStorage } from 'zustand/middleware'
import { addDays } from "../utils/date";

type ClientStore = {
  clients: User[];
};

type ClientStoreAction = {
  markVisit: (userId: number) => void;
  buyMembership: (userId: number, planId: number) => void;
}

export const isMembershipActive = (user: User) => {
  const m = user.membership;
  if (!m) return false;
  if (new Date(m.endDate) < new Date()) return false;
  if (m.visitsLeft !== null && m.visitsLeft <= 0) return false;
  return true;
};

export const useClientStore = create<ClientStore & ClientStoreAction>((set) => ({
  clients: clients,

  markVisit: (userId) =>
    set((state) => ({
      clients: state.clients.map((client) => {
        if (client.id !== userId || !client.membership) return client;
        if (!isMembershipActive(client)) return client;

        const { visitsLeft } = client.membership;

        return {
          ...client,
          membership: {
            ...client.membership,
            visitsLeft: visitsLeft === null ? null : visitsLeft - 1,
          },
          visits: [...client.visits, new Date().toISOString()],
        };
      }),
    })),

  buyMembership: (userId, planId) =>
    set((state) => ({
      clients: state.clients.map((client) => {
        if (client.id !== userId) return client;

        if (isMembershipActive(client)) return client;

        const plan = plans.find((p) => p.id === planId);
        if (!plan) return client;

        const today = new Date();
        return {
          ...client,
          membership: {
            planId: plan.id,
            endDate: addDays(today, plan.days).toISOString(),
            visitsLeft: plan.visits
          },
        };
      }),
    })),
}));