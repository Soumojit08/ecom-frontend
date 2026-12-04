import { Link, Outlet } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useAdminAccess } from "@/hooks/useAdminAccess";

const AdminRoute = () => {
  const { isPending, isFetching, isError, isAdmin, refetch } = useAdminAccess();

  if (isFetching || isPending) {
    return (
      <div className="flex justify-center p-8" role="status">
        <Spinner />
        <span className="sr-only">Checking admin access</span>
      </div>
    );
  }

  if (isAdmin) return <Outlet />;

  return (
    <main className="flex flex-col items-center gap-4 p-8 text-center">
      <h1 className="text-xl font-semibold">
        {isError ? "Could not verify admin access" : "Admin access required"}
      </h1>
      {isError && (
        <Button type="button" onClick={() => refetch()}>
          Try again
        </Button>
      )}
      <Link to="/" className="underline">
        Back to home
      </Link>
    </main>
  );
};

export default AdminRoute;
