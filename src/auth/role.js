export const isAdmin = (user) => user?.role === "ADMIN";
export const isSubAdmin = (user) => user?.role === "SUBADMIN";
export const isManager = (user) =>
  user?.role === "SUBADMIN" || user?.role === "ADMIN";
export const isUser = (user) => user?.role === "NORMAL";
