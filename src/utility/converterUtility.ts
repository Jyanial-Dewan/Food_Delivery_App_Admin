import type { IUser } from "@/types/user";

export const renderUserName = (id: number | undefined, users: IUser[]) => {
  if (!id) return;
  const user = users.find((usr) => usr.user_id === id);

  return user?.username;
};

export const convertDate = (isoDateString: Date) => {
  const date = new Date(isoDateString);
  const formattedDate = date.toLocaleString();
  return formattedDate;
};
