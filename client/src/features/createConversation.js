import api, { unwrapResponse } from "../utils/axios";

export const createConversation = async () => unwrapResponse(await api.post("/api/chat/create-conversation"));
