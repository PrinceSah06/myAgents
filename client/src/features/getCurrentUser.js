import api, { unwrapResponse } from "../utils/axios";

const getCurrentUser = async () => unwrapResponse(await api.get("/api/me"));

export default getCurrentUser;
