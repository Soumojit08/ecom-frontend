import { useState } from "react";
import { useAuth } from "@clerk/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Ban, Trash2, RotateCcw } from "lucide-react";
import toast from "react-hot-toast";
import { orderKeys } from "@/hooks/useOrders";
import api from "@/lib/axios";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

const joinedDate = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" });

export default function Users() {
  const { sessionId } = useAuth();
  const cache = useQueryClient();
  const [page, setPage] = useState(1);
  const users = useQuery({
    queryKey: ["admin-users", sessionId, page], enabled: Boolean(sessionId),
    queryFn: async ({ signal }) => (await api.get("/api/admin/users", { params: { page }, signal })).data,
  });
  const change = useMutation({
    mutationFn: ({ user, remove }) => {
      const path = "/api/admin/users/" + encodeURIComponent(user.id);
      return remove ? api.delete(path) : api.patch(path, { suspended: !user.suspended });
    },
    onSuccess: (_, { remove }) => {
      toast.success(remove ? "Account removed" : "Account access updated");
      if (remove && users.data?.users.length === 1 && page > 1) setPage(page - 1);
    },
    onError: () => toast.error("Could not update this account. Refresh and try again."),
    onSettled: () => Promise.all([
      cache.invalidateQueries({ queryKey: ["admin-users", sessionId] }),
      cache.invalidateQueries({ queryKey: orderKeys.analytics }),
    ]),
  });
  function confirmChange(user, remove) {
    const label = user.email || user.name || user.id;
    const prompt = remove ? `Permanently remove the sign-in account for ${label}? Order history will be retained.`
      : user.suspended ? `Restore sign-in access for ${label}?` : `Suspend sign-in access for ${label}?`;
    if (window.confirm(prompt)) change.mutate({ user, remove });
  }
  return (
    <main className="mx-auto w-full max-w-6xl space-y-5 p-4 sm:p-6 lg:p-8">
      <header className="flex items-baseline gap-3">
        <h1 className="font-sora text-3xl font-semibold tracking-tight">Users</h1>
        {users.data && <span className="text-sm text-muted-foreground">{users.data.total} accounts</span>}
      </header>
      {users.isPending ? <Skeleton aria-label="Loading users" className="h-32" /> :
        users.isError ? <div role="alert">Could not load users. <Button variant="outline" onClick={() => users.refetch()}>Retry</Button></div> :
        <section aria-label="User directory" className="divide-y rounded-xl border bg-card px-4 shadow-sm sm:px-6">
          {users.data.users.length === 0 && <p className="py-6 text-muted-foreground">No users on this page.</p>}
          {users.data.users.map(user => (
            <article key={user.id} className="flex flex-wrap items-center gap-4 py-4">
              <span aria-hidden="true" className="grid size-10 place-items-center rounded-xl bg-primary/10 font-semibold text-primary">{(user.name || user.email || "?").slice(0, 1).toUpperCase()}</span>
              <div className="min-w-0 flex-1">
                <h2 className="break-words font-semibold">{user.name || user.email || "Unnamed account"}</h2>
                {user.email && user.name && <p className="break-all text-sm text-muted-foreground">{user.email}</p>}
                <p className="text-xs text-muted-foreground">Joined {joinedDate.format(user.joined)}</p>
              </div>
              {user.role === "ADMIN" && <Badge variant="outline">Admin</Badge>}
              <Badge variant={user.suspended ? "destructive" : "secondary"}>{user.suspended ? "Suspended" : "Active"}</Badge>
              {user.manageable && <div className="flex w-full gap-2 sm:w-auto">
                <Button size="sm" variant="outline" disabled={change.isPending} onClick={() => confirmChange(user, false)}>
                  {user.suspended ? <RotateCcw /> : <Ban />}{user.suspended ? "Restore" : "Suspend"}
                </Button>
                <Button size="sm" variant="ghost" className="text-destructive" disabled={change.isPending} onClick={() => confirmChange(user, true)}><Trash2 />Remove</Button>
              </div>}
            </article>
          ))}
        </section>}
      {(page > 1 || users.data?.total > 20) && <nav aria-label="User pages" className="flex items-center justify-end gap-3">
        <Button variant="outline" disabled={page === 1 || change.isPending} onClick={() => setPage(page - 1)}>Previous</Button>
        <span className="text-sm">Page {page}</span>
        <Button variant="outline" disabled={!users.data || page * 20 >= users.data.total || change.isPending} onClick={() => setPage(page + 1)}>Next</Button>
      </nav>}
    </main>
  );
}
