import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, LiveTranscriptionEvents } from '@deepgram/sdk';

@Injectable()
export class DeepgramService {
  private readonly logger = new Logger(DeepgramService.name);
  private deepgram;

  constructor(private configService: ConfigService) {
    const apiKey = this.configService.get<string>('DEEPGRAM_API_KEY');

    if (!apiKey) {
      throw new Error('DEEPGRAM_API_KEY is not configured');
    }

    this.deepgram = createClient(apiKey);
    this.logger.log('Deepgram client initialized');
  }

  /**
   * Create a live transcription connection
   */
  async createLiveTranscription(
    onTranscript: (transcription: any) => void,
    onError: (error: any) => void,
  ) {
    try {
      const connection = this.deepgram.listen.live({
        model: 'nova-2',
        language: 'pt-BR', // Portuguese - change to 'en-US' for English
        smart_format: true,
        punctuate: true,
        interim_results: true,
        utterance_end_ms: 1000,
        vad_events: true,
        endpointing: 300,
        encoding: 'linear16',
        sample_rate: 16000,
        channels: 1,
        diarize: true, // Enable speaker diarization
        multichannel: false,
      });

      // Handle connection open
      connection.on(LiveTranscriptionEvents.Open, () => {
        this.logger.log('Deepgram connection opened');
      });

      // Handle transcription results
      connection.on(LiveTranscriptionEvents.Transcript, (data) => {
        const transcript = data.channel?.alternatives?.[0]?.transcript;

        if (transcript && transcript.length > 0) {
          const isFinal = data.is_final;
          const confidence = data.channel?.alternatives?.[0]?.confidence || 0;
          const words = data.channel?.alternatives?.[0]?.words || [];

          // Extract speaker information
          let speaker = null;
          if (words.length > 0 && words[0].speaker !== undefined) {
            // Get the most common speaker in this segment
            const speakerCounts = {};
            words.forEach((word) => {
              if (word.speaker !== undefined) {
                speakerCounts[word.speaker] =
                  (speakerCounts[word.speaker] || 0) + 1;
              }
            });
            speaker = Object.keys(speakerCounts).reduce((a, b) =>
              speakerCounts[a] > speakerCounts[b] ? a : b,
            );
          }

          onTranscript({
            transcript,
            isFinal,
            confidence,
            speaker: speaker !== null ? parseInt(speaker) : null,
            timestamp: new Date().toISOString(),
            words: isFinal ? words : [], // Only include word-level info for final results
          });
        }
      });

      // Handle metadata
      connection.on(LiveTranscriptionEvents.Metadata, (data) => {
        this.logger.debug('Metadata received:', data);
      });

      // Handle utterance end
      connection.on(LiveTranscriptionEvents.UtteranceEnd, (data) => {
        this.logger.debug('Utterance ended');
      });

      // Handle speech started
      connection.on(LiveTranscriptionEvents.SpeechStarted, (data) => {
        this.logger.log('Speech detected');
      });

      // Handle errors
      connection.on(LiveTranscriptionEvents.Error, (error) => {
        this.logger.error('Deepgram error:', error);
        onError(error);
      });

      // Handle connection close
      connection.on(LiveTranscriptionEvents.Close, () => {
        this.logger.log('Deepgram connection closed');
      });

      return connection;
    } catch (error) {
      this.logger.error('Failed to create live transcription:', error);
      throw error;
    }
  }

  /**
   * Send audio data to Deepgram
   */
  sendAudio(connection: any, audioData: Buffer) {
    try {
      if (connection && connection.getReadyState() === 1) {
        connection.send(audioData);
        this.logger.debug(`Sent ${audioData.length} bytes to Deepgram`);
      } else {
        this.logger.warn(
          `Connection not ready. State: ${connection?.getReadyState()}`,
        );
      }
    } catch (error) {
      this.logger.error('Failed to send audio:', error);
    }
  }

  /**
   * Close the connection
   */
  closeConnection(connection: any) {
    try {
      if (connection) {
        connection.finish();
        this.logger.log('Connection closed');
      }
    } catch (error) {
      this.logger.error('Failed to close connection:', error);
    }
  }
}
