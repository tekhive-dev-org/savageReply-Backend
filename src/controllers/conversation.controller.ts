import { Response } from "express";
import { AuthRequest } from "../middleware/auth.middleware";
import { ConversationService } from "../services/conversation.service";


export class ConversationController {

  static async chat(req: AuthRequest, res: Response) {
    const { conversationId, message } = req.body;

    const result = await ConversationService.chat(req.user.id, conversationId, message);
    return res.status(200).json({ success: true, data: result});
  }


  static async streamChat(req: AuthRequest, res: Response) {
    const { conversationId, message } = req.body;

    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");

    await ConversationService.streamChat(req.user.id, conversationId, message, res);
  }

  static async createConversation(req: AuthRequest, res: Response) {
    try {
      const { title } = req.body;
      const conversation = await ConversationService.createConversation(req.user.id, title);

      res.status(201).json(conversation);
    } 
    catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }

  static async addMessage(req: AuthRequest, res: Response) {
    try {
      const conversationId = req.params.conversationId as string;
      const { role, content, tone, style} = req.body;
      const message = await ConversationService.addMessage(req.user.id, conversationId, role, content, tone, style);

      res.status(201).json(message);
    } 
    catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }

  static async getConversation(req: AuthRequest, res: Response) {
    try {
      const conversationId = req.params.conversationId as string;

      const conversation = await ConversationService.getConversation(conversationId, req.user.id);
      if (!conversation) { return res.status(404).json({ message: "Conversation not found" }); }

      res.status(200).json(conversation);
    } 
    catch (error: any) { res.status(400).json({ message: error.message });
    }
  }

  static async getUserConversations(req: AuthRequest, res: Response) {
    const conversations = await ConversationService.getUserConversations(req.user.id);
    res.status(200).json(conversations);
  }

  static async renameConversation(req: AuthRequest, res: Response) {
    const { title } = req.body;
    const conversation = await ConversationService.renameConversation(req.user.id, req.params.id as string, title);

    return res.status(200).json({ success: true, data: conversation });
  }

  static async deleteConversation(req: AuthRequest, res: Response) {
    const conversation = await ConversationService.deleteConversation(req.user.id, req.params.id as string);

    return res.status(200).json({ success: true, data: conversation });
  }
}