import { createSlice } from "@reduxjs/toolkit";
const ConversationSlice = createSlice({
  name: "conversation",
  initialState: { conversations: [], selectedConversation: null },
  reducers: {

    setConversations:(state,action)=>{
        state.conversations = action.payload
        if (state.selectedConversation) {
            state.selectedConversation = action.payload.find(
              (conversation) => conversation._id === state.selectedConversation._id,
            ) ?? action.payload[0] ?? null;
        } else {
            state.selectedConversation = action.payload[0] ?? null;
        }
    }
,

    addConversation:(state,action)=>{
        state.conversations.unshift(action.payload)
        state.selectedConversation = action.payload
    }

    , setSelectConversation:(state,action)=>{
        state.selectedConversation =( action.payload)
    }

, setConversationTitle:(state,action)=>{

    const {title, conversationId} = action.payload;

    state.conversations = state.conversations.map((cov) =>
      cov._id === conversationId ? { ...cov, title } : cov
    )

    if(state.selectedConversation?._id ==conversationId){
        state.selectedConversation = {...state.selectedConversation,title}
    }

}




    

  },
});

export const {  setConversations,addConversation ,setConversationTitle,setSelectConversation} = ConversationSlice.actions;
export default ConversationSlice.reducer;
