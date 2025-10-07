#!/usr/bin/env node
/**
 * Script de teste para validar a funcionalidade de diarização
 *
 * Este script testa:
 * 1. Conexão WebSocket
 * 2. Início de sessão de transcrição
 * 3. Recebimento de dados com informações de speaker
 * 4. Parada de sessão
 */

const io = require('socket.io-client');

console.log('🧪 Iniciando teste de diarização...\n');

const socket = io('http://localhost:3000', {
  transports: ['websocket']
});

let testsPassed = 0;
let testsFailed = 0;
let receivedTranscription = false;
let receivedSpeakerInfo = false;

function test(name, condition, message) {
  if (condition) {
    console.log(`✅ ${name}: PASSOU`);
    testsPassed++;
  } else {
    console.log(`❌ ${name}: FALHOU - ${message}`);
    testsFailed++;
  }
}

socket.on('connect', () => {
  test('Conexão WebSocket', true, '');
  console.log(`   ID: ${socket.id}\n`);

  // Iniciar transcrição
  socket.emit('start-transcription', {
    sessionId: 'test-' + Date.now()
  });
});

socket.on('transcription-started', (data) => {
  test('Início de sessão', data && data.sessionId, 'Sem session ID');
  console.log(`   Session ID: ${data.sessionId}\n`);
  console.log('📝 Aguardando transcrições...');
  console.log('   (Fale algo no microfone para testar)\n');
});

socket.on('transcription', (data) => {
  if (!receivedTranscription) {
    console.log('\n📨 Primeira transcrição recebida:');
  }

  receivedTranscription = true;

  // Verificar estrutura de dados
  test('Campo transcript',
    data.transcript !== undefined,
    'Campo transcript ausente');

  test('Campo isFinal',
    data.isFinal !== undefined,
    'Campo isFinal ausente');

  test('Campo confidence',
    data.confidence !== undefined && data.confidence >= 0 && data.confidence <= 1,
    'Campo confidence inválido');

  test('Campo timestamp',
    data.timestamp !== undefined,
    'Campo timestamp ausente');

  // Verificar diarização
  if (data.isFinal) {
    console.log('\n🎯 Resultado FINAL recebido:');
    console.log(`   Texto: "${data.transcript}"`);
    console.log(`   Confiança: ${(data.confidence * 100).toFixed(1)}%`);

    if (data.speaker !== null && data.speaker !== undefined) {
      receivedSpeakerInfo = true;
      console.log(`   👤 Speaker: ${data.speaker}`);

      test('Speaker ID válido',
        Number.isInteger(data.speaker) && data.speaker >= 0,
        `Speaker ID inválido: ${data.speaker}`);

      test('Campo words presente',
        Array.isArray(data.words),
        'Campo words ausente ou não é array');

      if (Array.isArray(data.words) && data.words.length > 0) {
        console.log(`   📊 Palavras: ${data.words.length} palavras detectadas`);

        // Verificar se as palavras têm informação de speaker
        const wordsWithSpeaker = data.words.filter(w => w.speaker !== undefined).length;
        test('Palavras com speaker',
          wordsWithSpeaker > 0,
          'Nenhuma palavra com informação de speaker');
      }
    } else {
      console.log('   ⚠️  Speaker: Não identificado');
      console.log('   (Isso é normal se apenas uma pessoa está falando ou em áudio de teste)');
    }

    console.log('\n' + '='.repeat(70) + '\n');
  } else {
    // Resultado interim
    if (data.transcript) {
      process.stdout.write(`\r🔄 Interim: ${data.transcript.substring(0, 50)}...`);
    }
  }
});

socket.on('error', (error) => {
  test('Ausência de erros', false, error.message);
  console.error('\n❌ Erro recebido:', error);
});

socket.on('disconnect', () => {
  console.log('\n🔌 Desconectado do servidor');
});

// Parar após 15 segundos
setTimeout(() => {
  console.log('\n\n⏰ Tempo de teste encerrado');

  socket.emit('stop-transcription');

  setTimeout(() => {
    console.log('\n' + '='.repeat(70));
    console.log('📊 RESULTADOS DO TESTE');
    console.log('='.repeat(70));
    console.log(`✅ Testes passaram: ${testsPassed}`);
    console.log(`❌ Testes falharam: ${testsFailed}`);

    if (receivedTranscription) {
      console.log('✅ Transcrições foram recebidas');
    } else {
      console.log('❌ Nenhuma transcrição foi recebida (verifique se falou no microfone)');
    }

    if (receivedSpeakerInfo) {
      console.log('✅ Informações de diarização foram recebidas');
    } else {
      console.log('⚠️  Informações de speaker não foram recebidas');
      console.log('   Isso pode ser normal se:');
      console.log('   - Apenas uma pessoa falou');
      console.log('   - O áudio de teste não tinha múltiplos speakers');
      console.log('   - A diarização está desabilitada');
    }

    console.log('\n💡 DICAS:');
    console.log('   - Para testar diarização, tenha duas ou mais pessoas falando');
    console.log('   - Certifique-se de que diarize: true no deepgram.service.ts');
    console.log('   - Verifique a qualidade do áudio e do microfone');

    console.log('\n' + '='.repeat(70) + '\n');

    const exitCode = testsFailed === 0 && receivedTranscription ? 0 : 1;
    process.exit(exitCode);
  }, 2000);
}, 15000);

// Tratamento de erros
process.on('uncaughtException', (error) => {
  console.error('\n💥 Erro não capturado:', error.message);
  process.exit(1);
});

process.on('unhandledRejection', (error) => {
  console.error('\n💥 Promise rejeitada:', error.message);
  process.exit(1);
});

console.log('⏱️  Teste rodará por 15 segundos...');
console.log('🎤 Certifique-se de que o servidor está rodando e fale algo no microfone\n');
