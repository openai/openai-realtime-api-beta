import * as chai from 'chai';
const expect = chai.expect;

import { RealtimeConversation } from '../../index.js';

export async function run() {
  describe('RealtimeConversation', () => {
    it('Should match queued transcripts to items created out of order', () => {
      const conversation = new RealtimeConversation();
      const transcribe = (id, transcript) =>
        conversation.processEvent({
          event_id: `transcribe_${id}`,
          type: 'conversation.item.input_audio_transcription.completed',
          item_id: id,
          content_index: 0,
          transcript,
        });
      const create = (id) =>
        conversation.processEvent({
          event_id: `create_${id}`,
          type: 'conversation.item.created',
          item: {
            id,
            type: 'message',
            role: 'user',
            content: [{ type: 'input_audio' }],
          },
        }).item;

      transcribe('first', 'Hello');
      transcribe('second', '');

      expect(create('second').formatted.transcript).to.equal(' ');
      expect(create('first').formatted.transcript).to.equal('Hello');
      expect(conversation.queuedTranscriptItems).to.be.empty;
    });
  });
}
