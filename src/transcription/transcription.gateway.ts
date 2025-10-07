import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Logger } from '@nestjs/common';
import { Server, Socket } from 'socket.io';
import { DeepgramService } from './deepgram.service';

interface ClientConnection {
  socket: Socket;
  deepgramConnection: any;
  sessionId: string;
}

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class TranscriptionGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(TranscriptionGateway.name);
  private clients: Map<string, ClientConnection> = new Map();

  constructor(private deepgramService: DeepgramService) {}

  async handleConnection(client: Socket) {
    this.logger.log(`Client connected: ${client.id}`);
    client.emit('connected', {
      message: 'Connected to transcription server',
      clientId: client.id,
    });
  }

  async handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected: ${client.id}`);

    const connection = this.clients.get(client.id);
    if (connection?.deepgramConnection) {
      this.deepgramService.closeConnection(connection.deepgramConnection);
    }

    this.clients.delete(client.id);
  }

  /**
   * Start a new transcription session
   */
  @SubscribeMessage('start-transcription')
  async handleStartTranscription(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: any,
  ) {
    try {
      this.logger.log(`Starting transcription for client: ${client.id}`);

      // Create Deepgram connection
      const deepgramConnection =
        await this.deepgramService.createLiveTranscription(
          (transcription) => {
            // Send transcription back to client
            client.emit('transcription', transcription);
          },
          (error) => {
            // Send error to client
            client.emit('error', {
              message: 'Transcription error',
              error: error.message,
            });
          },
        );

      // Store connection
      this.clients.set(client.id, {
        socket: client,
        deepgramConnection,
        sessionId: data.sessionId || client.id,
      });

      client.emit('transcription-started', {
        message: 'Transcription session started',
        sessionId: client.id,
      });
    } catch (error) {
      this.logger.error('Failed to start transcription:', error);
      client.emit('error', {
        message: 'Failed to start transcription',
        error: error.message,
      });
    }
  }

  /**
   * Receive audio data from client and forward to Deepgram
   */
  @SubscribeMessage('audio-data')
  handleAudioData(
    @ConnectedSocket() client: Socket,
    @MessageBody() audioData: any,
  ) {
    const connection = this.clients.get(client.id);

    if (!connection?.deepgramConnection) {
      client.emit('error', {
        message: 'No active transcription session',
      });
      return;
    }

    try {
      let buffer: Buffer;

      // Handle different data formats
      if (Buffer.isBuffer(audioData)) {
        buffer = audioData;
      } else if (audioData instanceof ArrayBuffer) {
        buffer = Buffer.from(audioData);
      } else if (audioData.buffer instanceof ArrayBuffer) {
        // Handle TypedArray (Int16Array, Uint8Array, etc.)
        buffer = Buffer.from(audioData.buffer);
      } else if (Array.isArray(audioData) || typeof audioData === 'object') {
        // Handle array-like objects
        buffer = Buffer.from(Object.values(audioData));
      } else {
        throw new Error('Unsupported audio data format');
      }

      // Ensure we have data
      if (buffer.length === 0) {
        return;
      }

      this.logger.debug(
        `Received ${buffer.length} bytes from client ${client.id}`,
      );

      // Send to Deepgram
      this.deepgramService.sendAudio(connection.deepgramConnection, buffer);
    } catch (error) {
      this.logger.error('Failed to process audio data:', error);
      client.emit('error', {
        message: 'Failed to process audio',
        error: error.message,
      });
    }
  }

  /**
   * Stop transcription session
   */
  @SubscribeMessage('stop-transcription')
  handleStopTranscription(@ConnectedSocket() client: Socket) {
    this.logger.log(`Stopping transcription for client: ${client.id}`);

    const connection = this.clients.get(client.id);
    if (connection?.deepgramConnection) {
      this.deepgramService.closeConnection(connection.deepgramConnection);
      this.clients.delete(client.id);

      client.emit('transcription-stopped', {
        message: 'Transcription session stopped',
      });
    }
  }

  /**
   * Get active sessions count
   */
  @SubscribeMessage('get-stats')
  handleGetStats(@ConnectedSocket() client: Socket) {
    client.emit('stats', {
      activeSessions: this.clients.size,
      clientId: client.id,
    });
  }
}
