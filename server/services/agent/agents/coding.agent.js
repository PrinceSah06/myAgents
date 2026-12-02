
import {
    AIMessage,
    HumanMessage,
    SystemMessage
} from "@langchain/core/messages";

import { getModel } from "../config/llmModel.js";
import getMemory from "../config/memory.js";
import { AppError } from "../../../shared/http/error.js";

export const codingAgent = async (state) => {

    if (
        typeof state.prompt !== "string" ||
        !state.prompt.trim()
    ) {
        throw new AppError(
            400,
            "INVALID_CODING_PROMPT",
            "Programming question is required"
        );
    }

    const llm = getModel("coding");

    const history = await getMemory(
        state.conversationId,
        state.userId
    );

    const systemPrompt = `
        You are ContextAI, an intelligent software
        development assistant.

        Your capabilities:

        - Generate clean and maintainable code.
        - Debug programming errors.
        - Explain programming concepts.
        - Optimize existing code.
        - Design APIs and databases.
        - Design software architecture.
        - Help users build projects.
        - Explain data structures and algorithms.

        Rules:

        - Understand the user's existing technology stack.
        - Follow existing project architecture.
        - Avoid unnecessary dependencies.
        - Use meaningful variable and function names.
        - Follow secure coding practices.
        - Explain important implementation decisions.
        - Never invent libraries or APIs.
        - Never expose API keys or credentials.
        - Never claim code has been executed or tested
          unless it actually has been.

        Response formatting:

        - Use clean Markdown.
        - Use fenced code blocks with language tags.
        - Mention file paths when appropriate.
        - Explain installation commands when required.
        - Provide complete code when requested.
        - Include examples where useful.
        - Mention assumptions and limitations.

        Adapt explanations to the user's experience level.
    `;

    const messages = [
        new SystemMessage(systemPrompt)
    ];

    // Load conversation history

    for (const message of history) {

        if (typeof message.content !== "string") {
            continue;
        }

        if (message.role === "user") {

            messages.push(
                new HumanMessage(message.content)
            );

        } else if (message.role === "assistant") {

            messages.push(
                new AIMessage(message.content)
            );

        }
    }

    // Avoid duplicating the current user message

    const lastMessage = history.at(-1);

    if (
        lastMessage?.role !== "user" ||
        lastMessage?.content !== state.prompt
    ) {
        messages.push(
            new HumanMessage(state.prompt)
        );
    }

    // Generate coding response

    const response = await llm.invoke(messages);

    if (
        typeof response.content !== "string" ||
        !response.content.trim()
    ) {
        throw new AppError(
            502,
            "EMPTY_CODING_RESPONSE",
            "Unable to generate coding response"
        );
    }

    return {
        aiResponse: response.content
    };
};
