import { NODE_URL, nodeApi } from "@/api/Api";
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { io, Socket } from "socket.io-client";
import { useGlobalContext } from "./Global/GlobalContext";
import type { IOrder, IOrderStatus } from "@/types/order";
import { loadData } from "@/utility/utility";
import { useInternetStatus } from "@/hooks/useInternetStatus";
import type { IActiveUser } from "@/types/user";

interface SocketContextProviderProps {
  children: ReactNode;
}

interface SocketContex {
  socket: Socket;
  orderStatus: IOrderStatus | undefined;
  setOrderStatus: React.Dispatch<
    React.SetStateAction<IOrderStatus | undefined>
  >;
  orders: IOrder[];
  setOrders: React.Dispatch<React.SetStateAction<IOrder[]>>;
  emitUpdateStatus: (orderId: number) => void;
  setReloadController: React.Dispatch<React.SetStateAction<number>>;
  emitDeliveryRequest: ({
    delivery_man_id,
    order,
  }: {
    delivery_man_id: number;
    order: IOrder;
  }) => void;
  activeUsers: IActiveUser[];
}

const SocketContex = createContext({} as SocketContex);

// eslint-disable-next-line react-refresh/only-export-components
export function useSocketContext() {
  return useContext(SocketContex);
}

export function SocketContextProvider({
  children,
}: SocketContextProviderProps) {
  const { token } = useGlobalContext();
  const userId = token?.user_id;
  const isOnline = useInternetStatus();
  const [activeUsers, setActiveUsers] = useState<IActiveUser[]>([]);
  const adminSocketRef = useRef<Socket | null>(null);

  const socket = useMemo(() => {
    return io(NODE_URL, {
      path: "/socket.io/",
      query: {
        userId,
      },
      transports: ["websocket"],
    });
  }, [userId]);

  useEffect(() => {
    if (adminSocketRef.current) return; // already created

    const socket = io(`${NODE_URL}/admin`, {
      auth: { token: "admin-secret" },
      transports: ["websocket"],
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
      forceNew: true,
    });

    adminSocketRef.current = socket;

    socket.on("connect", () => {
      console.log("Admin connected", socket.id);
    });

    socket.on("activeUsers", (res) => {
      setActiveUsers(res.users);
    });

    socket.on("disconnect", (reason) => {
      console.log("Admin disconnected:", reason);
    });

    socket.on("reconnect", (attempt) => {
      console.log("Admin reconnected after attempt:", attempt);
    });

    return () => {
      socket.disconnect();
      adminSocketRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!adminSocketRef.current) return;

    if (isOnline && !adminSocketRef.current.connected) {
      adminSocketRef.current.connect();
    } else if (!isOnline && adminSocketRef.current.connected) {
      adminSocketRef.current.disconnect();
    }
  }, [isOnline]);

  const [orderStatus, setOrderStatus] = useState<IOrderStatus | undefined>(
    undefined,
  );
  const [orders, setOrders] = useState<IOrder[]>([]);
  const [reloadController, setReloadController] = useState(1);

  //Load Order Statuses
  useEffect(() => {
    const loadStatues = async () => {
      const params = {
        baseURL: NODE_URL,
        url: `${nodeApi.OrderStatuses}?vendor_id=${userId}`,
      };

      const res = await loadData(params);
      console.log(res);
      setOrderStatus(res.result);
    };

    loadStatues();
  }, [userId, reloadController]);

  //Load Orders
  useEffect(() => {
    const loadOrders = async () => {
      const params = {
        baseURL: NODE_URL,
        url: `${nodeApi.Orders}?vendor_id=${userId}`,
      };

      const res = await loadData(params);
      console.log(res);
      setOrders(res.result);
    };

    loadOrders();
  }, [userId]);

  //Listen to Socket Events
  useEffect(() => {
    socket.on("updateStatus", (order: IOrder) => {
      setOrders((prev) => {
        const newOrders = prev.filter((o) => o.order_id !== order.order_id);
        return [order, ...newOrders];
      });
    });

    socket.on("addOrder", (order: IOrder) => {
      setOrders((prev) => {
        const isExist = prev.find((item) => item.order_id === order.order_id);
        if (isExist) {
          const orders = prev.filter(
            (item) => item.order_id !== order.order_id,
          );
          return [order, ...orders];
        } else {
          return [order, ...prev];
        }
      });
    });

    return () => {
      socket.off("updateStatus");
      socket.off("addOrder");
    };
  }, [socket]);

  const emitUpdateStatus = (orderId: number) => {
    socket.emit("updateStatus", { order_id: orderId });
  };

  const emitDeliveryRequest = ({
    delivery_man_id,
    order,
  }: {
    delivery_man_id: number;
    order: IOrder;
  }) => {
    socket.emit("deliveryRequest", { delivery_man_id, order });
  };

  return (
    <SocketContex.Provider
      value={{
        socket,
        orderStatus,
        setOrderStatus,
        orders,
        setOrders,
        emitUpdateStatus,
        setReloadController,
        emitDeliveryRequest,
        activeUsers,
      }}
    >
      {children}
    </SocketContex.Provider>
  );
}
