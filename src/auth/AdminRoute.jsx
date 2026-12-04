import { Outlet } from "react-router-dom";
import ErrorPage from "@/pages/ErrorPage";
import { Spinner } from "@/components/ui/spinner";
import { useAdminAccess } from "@/hooks/useAdminAccess";

const AdminRoute = () => {
  const { isPending, isFetching, isFetchedAfterMount, isError, error, isAdmin, refetch } = useAdminAccess();

  if (isPending || (isFetching && !isFetchedAfterMount)) {
    return (
      <div className="flex justify-center p-8" role="status">
        <Spinner />
        <span className="sr-only">Checking admin access</span>
      </div>
    );
  }

  if (isAdmin) return <Outlet />;

  return isError
    ? <ErrorPage status={error?.response?.status ?? 500} onRetry={refetch} />
    : <ErrorPage status={403} />;
};

export default AdminRoute;
