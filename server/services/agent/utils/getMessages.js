import axios from "axios";

export const getMessages = async (convId, userId)=>{
    try {
        if (!convId || !userId) {
          throw new Error("conversationId and userId are required to get messages");
        }

        const {data} = await axios.get(`${process.env.CHAT_SERVICE.replace(/\/$/, "")}/get-messages/${convId}`,{
          headers: { "x-user-id": userId },
        })

        return data.data
        
    } catch (error) {
        
        throw error
    }

}

