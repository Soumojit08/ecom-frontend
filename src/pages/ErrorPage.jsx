import { SignInButton, useAuth } from "@clerk/react";
import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";

const errors = {
  401: [
    "access_denied.svg",
    "Sign in to continue",
    "This page requires a authorized signed-in account.",
  ],
  403: [
    "access_denied.svg",
    "Admin access required",
    "Your account doesn't have permission to open this page.",
  ],
  404: [
    "404error.svg",
    "Page not found",
    "This link may have changed or the page may have been removed.",
  ],
  500: [
    "server_error500.svg",
    "Something went wrong",
    "We couldn't load this page. Please try again.",
  ],
  "missing-files": [
    "missing_files.svg",
    "File unavailable",
    "The file you're looking for could not be loaded.",
  ],
};

export default function ErrorPage({ status = 500, onRetry }) {
  const { isSignedIn } = useAuth();
  const { pathname, search, hash } = useLocation();
  const [image, title, description] = errors[status] ?? errors[500];

  return (
    <section
      aria-labelledby="error-title"
      className="mx-auto grid min-h-[70vh] max-w-5xl items-center gap-8 px-6 py-12 md:grid-cols-2 md:gap-16"
    >
      <img
        src={`/${image}`}
        alt=""
        className="mx-auto h-48 w-full max-w-md object-contain md:h-80"
      />
      <div className="text-center md:text-left">
        <h1
          id="error-title"
          className="font-sora text-3xl font-semibold tracking-tight md:text-5xl"
        >
          {title}
        </h1>
        <p className="mt-4 text-muted-foreground">{description}</p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-5 md:justify-start">
          {Number(status) === 401 && !isSignedIn && (
            <SignInButton
              mode="modal"
              forceRedirectUrl={
                pathname === "/error/401" ? "/" : pathname + search + hash
              }
            >
              <Button>Sign in</Button>
            </SignInButton>
          )}
          {onRetry && <Button onClick={() => onRetry()}>Try again</Button>}
          <Link to="/" className="underline underline-offset-4">
            Back to home
          </Link>
          <Link to="/shop" className="underline underline-offset-4">
            Browse shop
          </Link>
        </div>
      </div>
    </section>
  );
}
