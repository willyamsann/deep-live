import { Module } from '@nestjs/common';
import { TranscriptionGateway } from './transcription.gateway';
import { DeepgramService } from './deepgram.service';

@Module({
  providers: [TranscriptionGateway, DeepgramService],
})
export class TranscriptionModule {}
