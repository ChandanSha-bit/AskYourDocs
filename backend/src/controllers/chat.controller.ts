import { Request, Response, NextFunction } from 'express';
import { ChatService } from '../services/chat.service.js';

export class ChatController {
  constructor(private chatService: ChatService) {}

  chat = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { message, history, namespace } = req.body;

      if (!message || typeof message !== 'string' || message.trim() === '') {
        res.status(400).json({
          error: {
            message: 'A valid string message parameter is required.',
            status: 400,
          },
        });
        return;
      }

      const response = await this.chatService.processChat({
        message: message.trim(),
        history,
        namespace,
      });

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };

  streamChat = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { message, history, namespace } = req.body;

      if (!message || typeof message !== 'string' || message.trim() === '') {
        res.status(400).json({
          error: {
            message: 'A valid string message parameter is required.',
            status: 400,
          },
        });
        return;
      }

      // The stream is newline-delimited JSON (NDJSON), not SSE.
      res.setHeader('Content-Type', 'application/x-ndjson; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');
      res.setHeader('X-Accel-Buffering', 'no');

      // Track client disconnects (e.g., user pressed "Stop") so we stop consuming
      // the LLM token stream instead of generating into a dead connection.
      let clientDisconnected = false;
      res.on('close', () => {
        if (!res.writableEnded) clientDisconnected = true;
      });

      const generator = this.chatService.streamChat({
        message: message.trim(),
        history,
        namespace,
      });

      for await (const chunk of generator) {
        if (clientDisconnected || res.writableEnded) break;
        res.write(chunk);
      }

      if (!res.writableEnded) res.end();
    } catch (error) {
      next(error);
    }
  };
}
