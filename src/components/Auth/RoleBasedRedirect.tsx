
import React from "react";
import { Navigate } from "react-router-dom";

type Role = "student" | "parent" | "driver" | "admin";

interface RoleBasedRedirectProps {
  role: Role;
}

export const RoleBasedRedirect: React.FC<RoleBasedRedirectProps> = ({ role }) => {
  switch (role) {
    case "student":
      return <Navigate to="/student" replace />;
    case "parent":
      return <Navigate to="/parent" replace />;
    case "driver":
      return <Navigate to="/driver" replace />;
    case "admin":
      return <Navigate to="/admin" replace />;
    default:
      return <Navigate to="/" replace />;
  }
};
