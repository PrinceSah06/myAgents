import { Code2, FileText, Image, MessageSquare, Presentation, Search, Send, Zap } from "lucide-react";
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { createConversation } from "../features/createConversation";
import sendMessage from "../features/sendMessage";
import { updateConversation } from "../features/updateConversation";
import { getErrorMessage } from "../utils/axios";
import { addConversation, setConversationTitle } from "../redux/conversationSlice";
import { addMessage } from "../redux/messageSlice";

const agents = [
  { id: "auto", icon: Zap, label: "Auto" },
  { id: "chat", icon: MessageSquare, label: "Chat" },
  { id: "coding", icon: Code2, label: "Coding" },
  { id: "search", icon: Search, label: "Search" },
  { id: "pdf", icon: FileText, label: "PDF" },
  { id: "ppt", icon: Presentation, label: "PPT" },
  { id: "vision", icon: Image, label: "Image" },
];

function ChatInput() {
  const [selectedAgent, setSelectedAgent] = useState("auto");
  const [value, setValue] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState("");
  const selectedConversation = useSelector((state) => state.conversation.selectedConversation);
  const dispatch = useDispatch();

  const handleSendMessage = async () => {
    const prompt = value.trim();
    if (!prompt || isSending) return;
    setError("");
    setIsSending(true);

    let conversation = selectedConversation;
    try {
      if (!conversation) {
        conversation = await createConversation();
        dispatch(addConversation(conversation));
      }

      dispatch(addMessage({ role: "user", content: prompt }));
      setValue("");

      if (conversation.title === "New Chat") {
        const title = prompt.slice(0, 120);
        await updateConversation({ id: conversation._id, title });
        dispatch(setConversationTitle({ conversationId: conversation._id, title }));
      }

      const result = await sendMessage({
        prompt,
        conversationId: conversation._id,
        agent: selectedAgent,
      });
      dispatch(addMessage({ role: "assistant", content: result.message }));
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Your message could not be sent."));
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="w-full border-t border-white/[0.06] bg-[#0d0f14] px-3 py-3 sm:px-5 sm:py-4">
      <div className="mx-auto w-full max-w-3xl rounded-2xl border border-white/[0.08] bg-white/[0.035] p-3 shadow-2xl shadow-black/20">
        <div className="mb-2 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {agents.map(({ id, icon: AgentIcon, label }) => (
            <button
              key={id}
              type="button"
              onClick={() => setSelectedAgent(id)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition ${selectedAgent === id ? "border-indigo-400/40 bg-indigo-500/20 text-indigo-100" : "border-white/[0.06] text-slate-400 hover:bg-white/[0.06]"}`}
            >
              <AgentIcon size={13} /> {label}
            </button>
          ))}
        </div>
        <textarea
          value={value}
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              handleSendMessage();
            }
          }}
          className="min-h-16 w-full resize-none bg-transparent text-sm leading-relaxed text-slate-200 outline-none placeholder:text-slate-600"
          placeholder="Message Cortex…"
          rows={2}
          disabled={isSending}
        />
        <div className="flex items-center justify-between gap-3">
          <p className="min-w-0 truncate text-xs text-rose-300" role="alert">{error}</p>
          <button
            type="button"
            aria-label="Send message"
            disabled={!value.trim() || isSending}
            onClick={handleSendMessage}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-500 text-white transition hover:bg-indigo-400 disabled:cursor-not-allowed disabled:bg-white/[0.05] disabled:text-slate-600"
          >
            <Send size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}

export default ChatInput;
