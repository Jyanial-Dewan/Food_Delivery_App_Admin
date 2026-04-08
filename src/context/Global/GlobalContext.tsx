import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { IUser, Token } from "@/types/user";
import { SocketContextProvider } from "../SocketContext";
import { NODE_URL, nodeApi } from "@/api/Api";
import { loadData } from "@/utility/utility";

interface GlobalContextProviderProps {
  children: ReactNode;
}

interface GlobalContex {
  token: Token | undefined;
  setToken: React.Dispatch<React.SetStateAction<Token | undefined>>;
  users: IUser[];
}

const GlobalContex = createContext({} as GlobalContex);

// eslint-disable-next-line react-refresh/only-export-components
export function useGlobalContext() {
  return useContext(GlobalContex);
}

export function GlobalContextProvider({
  children,
}: GlobalContextProviderProps) {
  const [token, setToken] = useState<Token | undefined>(undefined);
  const [users, setUsers] = useState<IUser[]>([]);

  //Load Users
  useEffect(() => {
    const loadUsers = async () => {
      const params = {
        baseURL: NODE_URL,
        url: `${nodeApi.Users}`,
      };

      const res = await loadData(params);
      console.log(res);
      setUsers(res.result);
    };

    loadUsers();
  }, []);

  return (
    <GlobalContex.Provider
      value={{
        token,
        setToken,
        users,
      }}
    >
      <SocketContextProvider>{children}</SocketContextProvider>
    </GlobalContex.Provider>
  );
}
