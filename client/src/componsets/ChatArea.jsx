import { useEffect, useState } from 'react'
import Nav from './Nav';
import MessageList from './MessageList';
import ChatInput from './ChatInput';
import { useDispatch, useSelector } from 'react-redux';
import { setMessages } from '../redux/messageSlice';
import getMessages from '../features/getMessages';
import { getErrorMessage } from '../utils/axios';

const ChatArea = () => {
  const selectedConversation = useSelector(state => state.conversation.selectedConversation)
  const conversationId = selectedConversation?._id


  const dispatch = useDispatch()
  const [loadError, setLoadError] = useState("")
  useEffect(() => {
    let cancelled = false
    dispatch(setMessages([]))

    const getMsg = async () => {

      
      if (!conversationId) return
      if(selectedConversation){
       if( selectedConversation.title ==="New Chat") return
      }

      try {
        const data = await getMessages(conversationId)
        if (!cancelled) {
          setLoadError("")
          dispatch(setMessages(Array.isArray(data) ? data : []))
        }
      } catch (error) {
        if (!cancelled) setLoadError(getErrorMessage(error, "Messages could not be loaded."))
      }
    }

    getMsg()
    return () => { cancelled = true }
  }, [conversationId, selectedConversation, dispatch])
  return (
    <main className='min-w-0 flex-1 flex flex-col'>
      
    <Nav/>
      <MessageList/>
      {loadError && <p className="px-4 py-2 text-center text-xs text-rose-300" role="alert">{loadError}</p>}
      <ChatInput/>
    </main>
  )
}

export default ChatArea
