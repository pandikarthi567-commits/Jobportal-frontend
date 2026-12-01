import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";

const OAuthSuccess = () => {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const token = params.get("token");
    const userParam = params.get("user");

    if (!token || !userParam) {
      navigate("/login", { replace: true });
      return;
    }

    try {
      const user = JSON.parse(decodeURIComponent(userParam));

      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));
      localStorage.setItem("role", user.role);

      if (user.role === "Employer") {
        navigate("/employer/dashboard", { replace: true });
      } else {
        navigate("/jobseeker/dashboard", { replace: true });
      }
    } catch {
      navigate("/login", { replace: true });
    }
  }, [location.search, navigate]);

  return (
    <div className="portal-page flex min-h-screen items-center justify-center bg-canvas text-fg">
      Redirecting...
    </div>
  );
};

export default OAuthSuccess;