import { readFileSync, writeFileSync } from "fs";

const writeTool: JSON = {
  type: "function",
  function: {
    name: "Write",
    description: "Write content to a file",
    parameters: {
      type: "object",
      required: ["file_path", "content"],
      properties: {
        file_path: {
          type: "string",
          description: "The path of the file to write to",
        },
        content: {
          type: "string",
          description: "The content to write to the file",
        },
      },
    },
  },
};

const readTool: JSON = {
  type: "function",
  function: {
    name: "Read",
    description: "Read and return the contents of a file",
    parameters: {
      type: "object",
      properties: {
        file_path: {
          type: "string",
          description: "The path to the file to read",
        },
      },
      required: ["file_path"],
    },
  },
};

export function handleWrite(funcCall: { arguments?: string }) {
  let parsedArgs: unknown;
  try {
    parsedArgs = JSON.parse(funcCall?.arguments ?? "{}");
  } catch {
    throw new Error("Invalid JSON arguments for write tool");
  }

  if (
    typeof parsedArgs !== "object" ||
    parsedArgs === null ||
    typeof (parsedArgs as { file_path?: unknown }).file_path !== "string" ||
    (parsedArgs as { file_path?: string }).file_path!.length === 0
  ) {
    throw new Error("file_path is required for write tool");
  }

  const filePath = (parsedArgs as { file_path: string }).file_path;
  const content =
    typeof (parsedArgs as { content?: unknown }).content === "string"
      ? (parsedArgs as { content: string }).content
      : "";

  writeFileSync(filePath, content, "utf-8");
}

export function handleRead(funcCall: { arguments?: string }) {
  let parsedArgs: unknown;
  try {
    parsedArgs = JSON.parse(funcCall?.arguments ?? "{}");
  } catch {
    throw new Error("Invalid JSON arguments for Read tool");
  }

  if (
    typeof parsedArgs !== "object" ||
    parsedArgs === null ||
    typeof (parsedArgs as { file_path?: unknown }).file_path !== "string" ||
    (parsedArgs as { file_path?: string }).file_path!.length === 0
  ) {
    throw new Error("file_path is required for Read tool");
  }

  const filePath = (parsedArgs as { file_path: string }).file_path;
  return readFileSync(filePath, "utf-8");
}

export { writeTool, readTool };
