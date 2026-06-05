import { ArrayMinSize, IsArray, IsBoolean, IsOptional, IsString, MinLength } from 'class-validator';

export class CreateChatDto {
  @IsBoolean()
  isGroup: boolean;

  @IsOptional()
  @IsString()
  title?: string;

  @IsArray()
  @ArrayMinSize(1)
  memberIds: string[];
}

export class SendMessageDto {
  @IsString()
  @MinLength(1)
  content: string;
}
