import Layout from "@/layout/Layout";
import ActiveUsers from "@/pages/ActiveUsers/ActiveUsers";
import KanbanBoard from "@/pages/KanbanBoard/KanbanBoard";
import Login from "@/pages/Login/Login";
import ManageDelivery from "@/pages/ManageDelivery/ManageDelivery";
import ManageStatus from "@/pages/ManageStatus/ManageStatus";
import Notifications from "@/pages/Notifications/Notifications";
import { createBrowserRouter } from "react-router-dom";

const routes = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    children: [
      { path: "kanban-board", element: <KanbanBoard /> },
      { path: "manage-cards", element: <ManageStatus /> },
      { path: "manage-delivery", element: <ManageDelivery /> },
      { path: "notifications", element: <Notifications /> },
      { path: "active-users", element: <ActiveUsers /> },
    ],
  },
  {
    path: "/login",
    element: <Login />,
  },
]);

export default routes;
