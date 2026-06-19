import { Response } from "express";
import { prisma } from "../config/prisma";
import { AppError } from "../utils/AppError";
import { openai } from "../config/openai";
import { SYSTEM_PROMPT } from "../prompts/systemPrompt";
import { MessageRole } from "@prisma/client";
import { TitleService } from "./title.service";
import { OpenAI } from "openai";


export class ConversationService {

  static async chat(userId: string, conversationId: string, content: string) {
    const conversation = await prisma.conversation.findFirst({ where: { id: conversationId, userId }, include: { messages: { orderBy: { createdAt: "asc" } } } });
    if (!conversation) { throw new AppError("Conversation not found", 404);}
    const isFirstMessage = conversation.messages.length === 0;

    const userMessage = await prisma.message.create({ data: { conversationId, role: MessageRole.user, content } });
    if (isFirstMessage) { 
      TitleService.generateTitle(content).then(async (title) => { 
        await prisma.conversation.update({ where: { id: conversationId }, data: { title } }); })
        .catch((err) => { console.error("Title generation failed:", err); }
    ); }
    
    const messages = [{ role: "system" as const, content: SYSTEM_PROMPT }, ...conversation.messages.map((message) => ({ role: message.role, content: message.content })), { role: "user" as const, content }];
    
    let completion: OpenAI.Chat.Completions.ChatCompletion;
    try { completion = await openai.chat.completions.create({ model: "gpt-4.1-mini", messages }); } 
    catch (error: any) {
      console.error(error);
      throw new AppError("AI service is currently unavailable", 500);
      
    }

    const assistantContent = completion.choices[0].message.content ?? "No response generated.";
    const assistantMessage = await prisma.message.create({ data: { conversationId, role: "assistant", content: assistantContent } });

    return { userMessage, assistantMessage };
  }


  static async streamChat(userId: string, conversationId: string, content: string, res: Response) {
    const conversation = await prisma.conversation.findFirst({
        where: { id: conversationId, userId },
        include: { messages: { orderBy: { createdAt: "asc" } } },
    });

    if (!conversation) { throw new AppError("Conversation not found", 404); }

    const isFirstMessage = conversation.messages.length === 0;

    if (isFirstMessage) { 
      TitleService.generateTitle(content).then(async (title) => { 
        await prisma.conversation.update({ where: { id: conversationId }, data: { title } }); })
        .catch((err) => { console.error("Title generation failed:", err); }
    ); }

    // Detect when browser closes connection
    let clientDisconnected = false;

    res.on("close", () => { clientDisconnected = true; });

    await prisma.message.create({ data: { conversationId, role: MessageRole.user, content } });

    const messages = [{ role: "system" as const, content: SYSTEM_PROMPT },

      ...conversation.messages.map((message) => ({
        role: message.role as
          | "user"
          | "assistant"
          | "system",
        content: message.content,
      })),

      { role: "user" as const, content },
    ];

    const stream = await openai.chat.completions.create({ model: "gpt-4.1-mini", messages, stream: true });

    let fullResponse = "";

    for await (const chunk of stream) {
      // Stop if user closed tab/browser
      if (clientDisconnected) { break; }

      const token = chunk.choices[0]?.delta?.content || "";
      if (!token) { continue; }
      fullResponse += token;

      res.write(`data: ${JSON.stringify({ token })}\n\n`);
    }

    // if (!clientDisconnected) {
    //   await prisma.message.create({
    //     data: {
    //       conversationId,
    //       role: MessageRole.assistant,
    //       content: fullResponse,
    //     },
    //   });

    //   res.write(
    //     `data: ${JSON.stringify({
    //       done: true,
    //     })}\n\n`
    //   );

    //   res.end();
    // }

    if (fullResponse.length > 0) { await prisma.message.create({ data: { conversationId, role: MessageRole.assistant, content: fullResponse } }); }

    if (!clientDisconnected) { 
      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      res.end();
    }
  }

  
  static async createConversation(userId: string, title?: string) {
    return prisma.conversation.create({ data: { userId, title: title ?? null } });
  }

  static async addMessage(
    userId: string,
    conversationId: string,
    role: "user" | "assistant" | "system",
    content: string,
    tone?: string,
    style?: string
  ) {
    const conversation = await prisma.conversation.findFirst({ where: { id: conversationId, userId } });
    if (!conversation) { throw new AppError("Conversation not found", 404); }

    return prisma.message.create({ data: { conversationId, role, content, tone, style } });
  }

  static async getConversation(conversationId: string, userId: string) {
      const conversation = await prisma.conversation.findFirst({
        where: { id: conversationId, userId },
        include: { messages: { orderBy: { createdAt: "asc"} } },
      });

      if (!conversation) { throw new AppError("Conversation not found", 404); }
      return conversation;
  }

  static async getUserConversations(userId: string) {
    const conversations = await prisma.conversation.findMany({ where: { userId }, orderBy: { updatedAt: "desc" } });
    if (!conversations) { throw new AppError("Conversations not found", 404); }
    return conversations;
  }

  static async renameConversation(userId: string, conversationId: string, title: string) {
    const conversation = await prisma.conversation.findFirst({ where: { id: conversationId, userId } });
    if (!conversation) { throw new AppError("Conversation not found", 404); }

    return prisma.conversation.update({ where: { id: conversationId }, data: { title } });
  }

  static async deleteConversation(userId: string, conversationId: string) {
    const conversation = await prisma.conversation.findFirst({ where: { id: conversationId, userId } });
    if (!conversation) { throw new Error("Conversation not found"); }

    await prisma.conversation.delete({ where: { id: conversationId } });
    return { message: "Conversation deleted successfully" };
  }

}