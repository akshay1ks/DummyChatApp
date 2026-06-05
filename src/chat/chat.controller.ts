import { Body, Controller, Get, Param, Post, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ChatService } from './chat.service';
import { CreateChatDto, SendMessageDto } from './dto';

@UseGuards(JwtAuthGuard)
@Controller('chat')
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Get()
  getChats(@Req() req: any) {
    return this.chatService.getUserChats(req.user.userId);
  }

  @Post()
  createChat(@Req() req: any, @Body() dto: CreateChatDto) {
    return this.chatService.createChat(req.user.userId, dto);
  }

  @Get(':chatId/messages')
  getMessages(@Req() req: any, @Param('chatId') chatId: string) {
    return this.chatService.getMessages(req.user.userId, chatId);
  }

  @Post(':chatId/messages')
  sendMessage(@Req() req: any, @Param('chatId') chatId: string, @Body() dto: SendMessageDto) {
    return this.chatService.sendMessage(req.user.userId, chatId, dto);
  }
}
