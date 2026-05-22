import { Response } from "express";
import { AuthRequest } from "../middleware/auth.middleware";
import { ConversationService } from "../services/conversation.service";

export class ConversationController {
  static async createConversation(
    req: AuthRequest,
    res: Response
  ) {
    try {
      const { title } = req.body;

      const conversation =
        await ConversationService.createConversation(
          req.user.id,
          title
        );

      res.status(201).json(conversation);
    } catch (error: any) {
      res.status(400).json({
        message: error.message,
      });
    }
  }

  static async addMessage(
    req: AuthRequest,
    res: Response
  ) {
    try {
      const conversationId = req.params.conversationId as string;

      const {
        role,
        content,
        tone,
        style,
      } = req.body;

      const message =
        await ConversationService.addMessage(
          req.user.id,
          conversationId,
          role,
          content,
          tone,
          style
        );

      res.status(201).json(message);
    } catch (error: any) {
      res.status(400).json({
        message: error.message,
      });
    }
  }

  static async getConversation(
    req: AuthRequest,
    res: Response
  ) {
    try {
      const conversationId = req.params.conversationId as string;

      const conversation =
        await ConversationService.getConversation(
          conversationId,
          req.user.id
        );

      if (!conversation) {
        return res.status(404).json({
          message: "Conversation not found",
        });
      }

      res.status(200).json(conversation);
    } catch (error: any) {
      res.status(400).json({
        message: error.message,
      });
    }
  }

  static async getUserConversations(req: AuthRequest, res: Response) {
    const conversations =
        await ConversationService.getUserConversations(
        req.user.id
        );

    res.status(200).json(conversations);
}
}