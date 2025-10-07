/**
 * Exemplo de uso da API de transcrição com diarização
 *
 * Este exemplo mostra como conectar ao servidor WebSocket e processar
 * transcrições com identificação de speakers.
 */

const io = require('socket.io-client');

// Conectar ao servidor
const socket = io('http://localhost:3000', {
  transports: ['websocket']
});

// Rastrear speakers detectados
const speakers = new Map();

socket.on('connect', () => {
  console.log('✅ Conectado ao servidor');
  console.log('ID do cliente:', socket.id);
});

socket.on('transcription-started', (data) => {
  console.log('🎤 Transcrição iniciada');
  console.log('Session ID:', data.sessionId);
  speakers.clear(); // Limpar speakers anteriores
});

socket.on('transcription', (data) => {
  const { transcript, isFinal, confidence, speaker, timestamp } = data;

  if (isFinal) {
    // Apenas processar resultados finais
    console.log('\n' + '='.repeat(80));
    console.log(`⏰ Timestamp: ${new Date(timestamp).toLocaleTimeString()}`);

    if (speaker !== null && speaker !== undefined) {
      console.log(`👤 Speaker ${speaker}`);

      // Rastrear estatísticas por speaker
      if (!speakers.has(speaker)) {
        speakers.set(speaker, {
          count: 0,
          totalConfidence: 0,
          transcriptions: []
        });
      }

      const speakerData = speakers.get(speaker);
      speakerData.count++;
      speakerData.totalConfidence += confidence;
      speakerData.transcriptions.push(transcript);
    } else {
      console.log('👤 Speaker: Não identificado');
    }

    console.log(`💬 Transcrição: ${transcript}`);
    console.log(`📊 Confiança: ${(confidence * 100).toFixed(1)}%`);
    console.log('='.repeat(80));
  } else {
    // Resultados interim (parciais)
    process.stdout.write(`\r🔄 Interim: ${transcript}`);
  }
});

socket.on('error', (error) => {
  console.error('❌ Erro:', error.message);
});

socket.on('transcription-stopped', (data) => {
  console.log('\n🛑 Transcrição parada');

  // Exibir estatísticas finais
  if (speakers.size > 0) {
    console.log('\n' + '='.repeat(80));
    console.log('📊 ESTATÍSTICAS POR SPEAKER');
    console.log('='.repeat(80));

    speakers.forEach((data, speaker) => {
      const avgConfidence = (data.totalConfidence / data.count) * 100;
      console.log(`\n👤 Speaker ${speaker}:`);
      console.log(`   - Total de falas: ${data.count}`);
      console.log(`   - Confiança média: ${avgConfidence.toFixed(1)}%`);
      console.log(`   - Última fala: "${data.transcriptions[data.transcriptions.length - 1]}"`);
    });

    console.log('\n' + '='.repeat(80));
  }
});

socket.on('disconnect', () => {
  console.log('❌ Desconectado do servidor');
});

// Exemplo de como iniciar uma transcrição
// (Normalmente você enviaria dados de áudio aqui)
setTimeout(() => {
  console.log('Iniciando sessão de transcrição...');
  socket.emit('start-transcription', {
    sessionId: Date.now()
  });

  // Para enviar dados de áudio:
  // socket.emit('audio-data', audioBuffer);
}, 1000);

// Para parar a transcrição após 30 segundos (exemplo)
setTimeout(() => {
  console.log('\nParando transcrição...');
  socket.emit('stop-transcription');

  setTimeout(() => {
    process.exit(0);
  }, 1000);
}, 30000);
