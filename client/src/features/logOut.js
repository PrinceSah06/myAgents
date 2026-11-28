import api from "../utils/axios";

const logOut = async () => {
  await api.post("/api/auth/logout");
  return true;
};

export default logOut;
