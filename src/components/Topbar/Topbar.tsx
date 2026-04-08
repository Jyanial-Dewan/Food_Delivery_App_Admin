import { Link, NavLink } from "react-router-dom";
import logo from "@/assets/logo.png";
import { ChartColumnBig, Kanban, Mail, Motorbike, Users } from "lucide-react";

const Topbar = () => {
  return (
    <div className="flex justify-between items-center h-[3rem] w-full px-[12px] bg-white shadow-md fixed z-40">
      <Link to="/">
        <img src={logo} alt="logo" className="h-[2rem] w-auto" />
      </Link>

      <div className="flex gap-1 items-center">
        <NavLink
          to="/kanban-board"
          className={({ isActive }) =>
            isActive
              ? "bg-green-100 px-2 py-2 rounded-md flex gap-2 items-center hover:bg-green-200"
              : "px-2 py-2 rounded-md flex gap-2 items-center hover:bg-green-200"
          }
        >
          <Kanban className="text-2xl" />
          <p className="font-semibold hidden lg:block transition duration-300 ease-in-out">
            Kanban Board
          </p>
        </NavLink>

        <NavLink
          to="/manage-cards"
          className={({ isActive }) =>
            isActive
              ? "bg-green-100 px-2 py-2 rounded-md flex gap-2 items-center hover:bg-green-200"
              : "px-2 py-2 rounded-md flex gap-2 items-center hover:bg-green-200"
          }
        >
          <ChartColumnBig className="text-2xl" />
          <p className="font-semibold hidden lg:block transition duration-300 ease-in-out">
            Manage Cards
          </p>
        </NavLink>

        <NavLink
          to="/manage-delivery"
          className={({ isActive }) =>
            isActive
              ? "bg-green-100 px-2 py-2 rounded-md flex gap-2 items-center hover:bg-green-200"
              : "px-2 py-2 rounded-md flex gap-2 items-center hover:bg-green-200"
          }
        >
          <Motorbike className="text-2xl" />
          <p className="font-semibold hidden lg:block transition duration-300 ease-in-out">
            Manage Delivery
          </p>
        </NavLink>

        <NavLink
          to="/notifications"
          className={({ isActive }) =>
            isActive
              ? "bg-green-100 px-2 py-2 rounded-md flex gap-2 items-center hover:bg-green-200"
              : "px-2 py-2 rounded-md flex gap-2 items-center hover:bg-green-200"
          }
        >
          <Mail className="text-2xl" />
          <p className="font-semibold hidden lg:block transition duration-300 ease-in-out">
            Notifications
          </p>
        </NavLink>

        <NavLink
          to="/active-users"
          className={({ isActive }) =>
            isActive
              ? "bg-green-100 px-2 py-2 rounded-md flex gap-2 items-center hover:bg-green-200"
              : "px-2 py-2 rounded-md flex gap-2 items-center hover:bg-green-200"
          }
        >
          <Users className="text-2xl" />
          <p className="font-semibold hidden lg:block transition duration-300 ease-in-out">
            Active Users
          </p>
        </NavLink>
      </div>
    </div>
  );
};

export default Topbar;
