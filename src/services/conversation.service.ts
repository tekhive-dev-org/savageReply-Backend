import { prisma } from "../config/prisma";

export class ConversationService {
  
  static async createConversation(userId: string, title?: string) {
    return prisma.conversation.create({
      data: {
        userId,
        title,
      },
    });
  }

  static async addMessage(
    userId: string,
    conversationId: string,
    role: "user" | "assistant" | "system",
    content: string,
    tone?: string,
    style?: string
  ) {
    const conversation =
      await prisma.conversation.findFirst({
        where: {
          id: conversationId,
          userId,
        },
      });

    if (!conversation) {
      throw new Error("Conversation not found");
    }

    return prisma.message.create({
      data: {
        conversationId,
        role,
        content,
        tone,
        style,
      },
    });
  }

  static async getConversation(conversationId: string, userId: string) {
      return prisma.conversation.findFirst({
        where: {
          id: conversationId,
          userId,
        },
        include: {
          messages: {
            orderBy: {
              createdAt: "asc",
            },
          },
        },
      });
  }

  static async getUserConversations(userId: string) {
    return prisma.conversation.findMany({
      where: {
        userId,
      },
      orderBy: {
        updatedAt: "desc",
      },
    });
  }

}