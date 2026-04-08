import Topbar from "@/components/Topbar/Topbar";
import { useGlobalContext } from "@/context/Global/GlobalContext";
import { Outlet } from "react-router-dom";

const MainApp = () => {
  const { token } = useGlobalContext();
  return (
    <>
      {token?.user_type === "OWNER" && (
        <div>
          <nav>
            <Topbar />
          </nav>
          <div className="p-4 pt-16">
            <Outlet />
          </div>
        </div>
      )}
    </>
  );
};

export default MainApp;
