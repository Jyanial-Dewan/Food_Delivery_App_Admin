import { useGlobalContext } from "@/context/Global/GlobalContext";
import { useSocketContext } from "@/context/SocketContext";
import { renderUserName } from "@/utility/converterUtility";
// import React from "react";

const ActiveUsers = () => {
  const { activeUsers } = useSocketContext();
  const { users } = useGlobalContext();
  return (
    <div>
      {activeUsers.map((user, index) => (
        <p key={user.userId}>
          {index + 1}. {renderUserName(user.userId, users)}
        </p>
      ))}
    </div>
  );
};

export default ActiveUsers;
