(function (Scratch) {
  'use strict';
  if (!Scratch || !Scratch.extensions) throw new Error('Esta extensión requiere TurboWarp.');
  let startedAt = 0;
  class RescateEspacialAPI {
    getInfo() {
      return {
        id: 'rescateespacialapi',
        name: 'Rescate Espacial API',
        color1: '#741b35', color2: '#4b1025', color3: '#a83b62',
        blocks: [
          { opcode: 'startTimer', blockType: Scratch.BlockType.COMMAND, text: 'iniciar cronómetro de partida' },
          { opcode: 'sendResult', blockType: Scratch.BlockType.COMMAND,
            text: 'enviar resultado puntos [SCORE] nivel [LEVEL] resultado [RESULT]',
            arguments: {
              SCORE: { type: Scratch.ArgumentType.NUMBER, defaultValue: 0 },
              LEVEL: { type: Scratch.ArgumentType.NUMBER, defaultValue: 1 },
              RESULT: { type: Scratch.ArgumentType.STRING, menu: 'results', defaultValue: 'Victoria' }
            }
          }
        ],
        menus: { results: { acceptReporters: false, items: ['Victoria', 'Derrota'] } }
      };
    }
    startTimer() { startedAt = Date.now(); }
    sendResult(args) {
      const durationSeconds = startedAt ? Math.max(0, Math.floor((Date.now() - startedAt) / 1000)) : 0;
      const score = Math.max(0, Math.floor(Number(args.SCORE) || 0));
      const level = Math.min(5, Math.max(1, Math.floor(Number(args.LEVEL) || 1)));
      const result = String(args.RESULT) === 'Derrota' ? 'Derrota' : 'Victoria';
      const message = { type: 'RESCATE_SPACIAL_RESULT', score, level, durationSeconds, result };
      if (window.parent && window.parent !== window) window.parent.postMessage(message, '*');
    }
  }
  Scratch.extensions.register(new RescateEspacialAPI());
})(Scratch);
