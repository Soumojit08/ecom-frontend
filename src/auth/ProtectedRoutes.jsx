import { Outlet } from "react-router-dom";
import { useAuth } from "@clerk/react";
import ErrorPage from "@/pages/ErrorPage";
import { Spinner } from "@/components/ui/spinner";


const ProtectedRoute = () => {
  const { isLoaded, isSignedIn } = useAuth();

  if (!isLoaded) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <Spinner />
      </div>
    );
  }

  if (!isSignedIn) {
    return <ErrorPage status={401} />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
