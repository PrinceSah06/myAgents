import api, { unwrapResponse } from "../utils/axios";

const sendMessage = async (payload) => unwrapResponse(await api.post("/api/agent/chat", payload));

export default sendMessage;
