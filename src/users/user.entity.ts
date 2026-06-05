import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ChatMember } from '../chat/chat-member.entity';
import { Message } from '../chat/message.entity';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  phoneNumber: string;

  @Column({ default: '' })
  fullName: string;

  @Column({ default: '' })
  avatarUrl: string;

  @Column({ default: true })
  isActive: boolean;

  @OneToMany(() => ChatMember, (member) => member.user)
  memberships: ChatMember[];

  @OneToMany(() => Message, (message) => message.sender)
  sentMessages: Message[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
