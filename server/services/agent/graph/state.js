
import { Annotation } from "@langchain/langgraph";

export const agentState = Annotation.Root({

    prompt: Annotation(),

    aiResponse: Annotation(),

    agent: Annotation(),

    conversationId: Annotation(),

    userId: Annotation(),

    searchResults: Annotation({
        default: () => [],
        reducer: (_, next) => next
    }),

    documentText: Annotation(),

    fileName: Annotation(),

    totalPages: Annotation()

});
