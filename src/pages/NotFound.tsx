import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-6">
      <div className="text-center max-w-md">
        <div className="font-display text-7xl font-semibold tracking-tight text-primary">404</div>
        <h1 className="mt-4 font-display text-2xl font-semibold">Page not found</h1>
        <p className="mt-2 text-muted-foreground">
          The page you're looking for doesn't exist in the FinOps Studio.
        </p>
        <Button asChild className="mt-6">
          <Link to="/ai-studio">Back to AI Studio</Link>
        </Button>
      </div>
    </div>
  );
}
