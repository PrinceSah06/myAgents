import api, { unwrapResponse } from "../utils/axios";

export const getConversations = async () => unwrapResponse(await api.get("/api/chat/get-conversations"));
