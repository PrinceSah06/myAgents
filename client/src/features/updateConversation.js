import api, { unwrapResponse } from "../utils/axios";

export const updateConversation = async (payload) => unwrapResponse(await api.post("/api/chat/update-conversation", payload));
