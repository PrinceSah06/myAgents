import api, { unwrapResponse } from "../utils/axios";

const getMessages = async (id) => unwrapResponse(await api.get(`/api/chat/get-messages/${id}`));

export default getMessages;
