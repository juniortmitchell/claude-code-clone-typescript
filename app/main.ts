import OpenAI from "openai";
import {
  writeTool,
  readTool,
  bashTool,
  handleWrite,
  handleRead,
  handleBash,
} from "./tools.ts";

type ChatMessage = OpenAI.Chat.Completions.ChatCompletionMessageParam;

async function main() {
  const [, , flag, prompt] = process.argv;
  const apiKey = process.env.OPENROUTER_API_KEY;
  const baseURL =
    process.env.OPENROUTER_BASE_URL ?? "https://openrouter.ai/api/v1";

  if (!apiKey) {
    throw new Error("OPENROUTER_API_KEY is not set");
  }
  if (flag !== "-p" || !prompt) {
    throw new Error("error: -p flag is required");
  }

  const client = new OpenAI({
    apiKey: apiKey,
    baseURL: baseURL,
  });

  const tools = [writeTool, readTool, bashTool];

  const messages: ChatMessage[] = [{ role: "user", content: prompt }];

  while (true) {
    const response = await client.chat.completions.create({
      model: "anthropic/claude-haiku-4.5",
      messages,
      tools,
    });

    if (!response.choices || response.choices.length === 0) {
      throw new Error("no choices in response");
    }

    const message = response.choices[0].message;

    if (message.tool_calls && message.tool_calls.length > 0) {
      messages.push({
        role: "assistant",
        content: message.content ?? "",
        tool_calls: message.tool_calls,
      });

      for (const toolCall of message.tool_calls) {
        const funcCall = toolCall.function;
        if (!funcCall) {
          continue;
        }

        if (funcCall.name === "Read") {
          const toolOutput = handleRead(funcCall);
          messages.push({
            role: "tool",
            content: toolOutput,
            tool_call_id: toolCall.id,
          });
        } else if (funcCall.name === "Write") {
          handleWrite(funcCall);
          messages.push({
            role: "tool",
            content: "Write tool executed successfully",
            tool_call_id: toolCall.id,
          });
        } else if (funcCall.name === "Bash") {
          const toolOutput = handleBash(funcCall);
          messages.push({
            role: "tool",
            content: toolOutput,
            tool_call_id: toolCall.id,
          });
        } else {
          const errorMessage = `Unknown tool called: ${funcCall.name}`;
          console.error(errorMessage);
          messages.push({
            role: "tool",
            content: errorMessage,
            tool_call_id: toolCall.id,
          });
        }
      }
      continue;
    }

    const finalContent =
      typeof message.content === "string"
        ? message.content
        : JSON.stringify(message.content ?? "");
    console.log(finalContent);
    break;
  }
}

main();
