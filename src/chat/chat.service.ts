import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Chat } from './chat.entity';
import { ChatMember } from './chat-member.entity';
import { Message } from './message.entity';
import { CreateChatDto, SendMessageDto } from './dto';
import { User } from '../users/user.entity';

@Injectable()
export class ChatService {
  constructor(
    @InjectRepository(Chat)
    private readonly chatRepository: Repository<Chat>,
    @InjectRepository(ChatMember)
    private readonly memberRepository: Repository<ChatMember>,
    @InjectRepository(Message)
    private readonly messageRepository: Repository<Message>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async createChat(currentUserId: string, dto: CreateChatDto) {
    const uniqueMemberIds = [...new Set([currentUserId, ...dto.memberIds])];
    const users = await this.userRepository.find({ where: { id: In(uniqueMemberIds) } });

    if (users.length !== uniqueMemberIds.length) {
      throw new NotFoundException('One or more users were not found');
    }

    const chat = await this.chatRepository.save(
      this.chatRepository.create({
        isGroup: dto.isGroup,
        title: dto.title || '',
      }),
    );

    await this.memberRepository.save(
      uniqueMemberIds.map((userId) =>
        this.memberRepository.create({
          chatId: chat.id,
          userId,
        }),
      ),
    );

    return this.getChatById(currentUserId, chat.id);
  }

  async getUserChats(currentUserId: string) {
    const memberships = await this.memberRepository.find({
      where: { userId: currentUserId },
      relations: { chat: true },
    });

    return Promise.all(
      memberships.map((membership) => this.getChatById(currentUserId, membership.chatId)),
    );
  }

  async getChatById(currentUserId: string, chatId: string) {
    const member = await this.memberRepository.findOne({
      where: { chatId, userId: currentUserId },
    });

    if (!member) {
      throw new ForbiddenException('You are not a member of this chat');
    }

    const chat = await this.chatRepository.findOne({ where: { id: chatId } });
    if (!chat) {
      throw new NotFoundException('Chat not found');
    }

    const members = await this.memberRepository.find({
      where: { chatId },
      relations: { user: true },
    });

    const latestMessage = await this.messageRepository.findOne({
      where: { chatId },
      order: { createdAt: 'DESC' },
      relations: { sender: true },
    });

    return {
      ...chat,
      members: members.map((item) => item.user),
      latestMessage,
    };
  }

  async getMessages(currentUserId: string, chatId: string) {
    await this.getChatById(currentUserId, chatId);

    return this.messageRepository.find({
      where: { chatId },
      order: { createdAt: 'ASC' },
      relations: { sender: true },
    });
  }

  async sendMessage(currentUserId: string, chatId: string, dto: SendMessageDto) {
    await this.getChatById(currentUserId, chatId);

    const message = this.messageRepository.create({
      chatId,
      senderId: currentUserId,
      content: dto.content,
    });

    await this.messageRepository.save(message);

    return this.messageRepository.findOne({
      where: { id: message.id },
      relations: { sender: true },
    });
  }
}
