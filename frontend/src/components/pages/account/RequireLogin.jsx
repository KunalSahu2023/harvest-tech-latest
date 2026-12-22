import React from "react";
import {Navigate, useLocation} from "react-router-dom";
import {getUser} from "./session";

const RequireLogin = ({ children }) => {
    const location = useLocation();
    if (!getUser()) return<Navigate to="/login" replace state={{ from: location.pathname}} />;

    return children;
}

export default RequireLogin;