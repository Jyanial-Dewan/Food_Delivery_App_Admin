import { useGlobalContext } from "@/context/Global/GlobalContext";
import { Navigate, useLocation } from "react-router-dom";
import MainApp from "./MainApp";

const Layout = () => {
  const { token } = useGlobalContext();
  const location = useLocation();

  console.log(token);

  if (!token) {
    return <Navigate state={location.pathname} to="/login" replace />;
  }

  return <MainApp />;
};

export default Layout;
