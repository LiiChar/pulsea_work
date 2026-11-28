import { useMemo, useState } from "react";

import type { User } from "./shared/types/user";

import { UserItem } from "./shared/components/users/UserItem";
import { useClientStore } from "./shared/store/client";
import { UserCard } from "./shared/components/users/UserCard";

function App() {
  const clients = useClientStore((store) => store.clients);
  const selectedClientId = useClientStore((store) => store.selectedClientId);
  const setSelectedClientId = useClientStore((store) => store.setSelectedClientId);

  const [searchQuery, setSearchQuery] = useState("");

  const filteredClients = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return clients;

    return clients.filter((client) => {
      return client.name.toLowerCase().includes(q) || client.phone.includes(q);
    });
  }, [clients, searchQuery]);

  const selectedClient = useClientStore((s) =>
    s.clients.find((c) => c.id === selectedClientId) ?? null
  );

  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-6xl px-4 py-6 flex flex-col gap-2">
        <h1 className="text-lg font-semibold">Клиенты</h1>

        <input
          type="text"
          placeholder="Поиск по имени или телефону"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="border border-border rounded-lg p-2 w-full bg-secondary"
        />

       <div className="flex flex-col lg:flex-row gap-2">
          <div className="flex flex-col gap-2 w-full lg:w-1/3 lg:max-h-[calc(100vh-220px)] lg:overflow-y-auto">
            {filteredClients.length > 0 ? (
              filteredClients.map((client) => (
                <UserItem
                  key={client.id}
                  user={client}
                  className={selectedClient?.id === client.id ?  "border-primary bg-primary/10" : ""}
                  onClick={() => setSelectedClientId(selectedClientId === client.id ? null : client.id)}
                />
              ))
            ) : (
              <div className="text-sm text-muted-foreground text-center py-4">
                Клиенты не найдены
              </div>
            )}
          </div>

          {selectedClient && (
            <div className="w-full lg:w-2/3">
              <UserCard user={selectedClient} />
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

export default App;