import { describe, it } from 'node:test';
import * as assert from 'node:assert/strict';
import { parseWhatsAppChat } from '../src/lib/parser';

function assertLocalDate(
  actual: Date,
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  second = 0
): void {
  assert.equal(actual.getFullYear(), year, `year mismatch for ${actual.toISOString()}`);
  assert.equal(actual.getMonth() + 1, month, `month mismatch for ${actual.toISOString()}`);
  assert.equal(actual.getDate(), day, `day mismatch for ${actual.toISOString()}`);
  assert.equal(actual.getHours(), hour, `hour mismatch for ${actual.toISOString()}`);
  assert.equal(actual.getMinutes(), minute, `minute mismatch for ${actual.toISOString()}`);
  assert.equal(actual.getSeconds(), second, `second mismatch for ${actual.toISOString()}`);
}

describe('parseWhatsAppChat', () => {
  it('parses Android 12h and 24h formats including midnight/noon edge cases and BOM/CRLF', () => {
    const raw12h =
      '\uFEFF03/25/26, 12:05\u202fAM - Rafi: Midnight ping\r\n' +
      '03/25/26, 12:30 PM - Tania: Noon check\r\n' +
      '03/25/26, 11:45 PM - Nabil: Late night\r';

    const msgs12h = parseWhatsAppChat(raw12h);
    assert.equal(msgs12h.length, 3);
    assert.equal(msgs12h[0].sender, 'Rafi');
    assert.equal(msgs12h[0].text, 'Midnight ping');
    assert.equal(msgs12h[0].isMedia, false);
    assertLocalDate(msgs12h[0].date, 2026, 3, 25, 0, 5, 0);

    assert.equal(msgs12h[1].sender, 'Tania');
    assertLocalDate(msgs12h[1].date, 2026, 3, 25, 12, 30, 0);

    assert.equal(msgs12h[2].sender, 'Nabil');
    assertLocalDate(msgs12h[2].date, 2026, 3, 25, 23, 45, 0);

    const raw24h =
      '25/03/2026, 00:05 - Rafi: Zero hour\n' +
      '25/03/2026, 19:42 - Tania: Evening chai';
    const msgs24h = parseWhatsAppChat(raw24h);
    assert.equal(msgs24h.length, 2);
    assertLocalDate(msgs24h[0].date, 2026, 3, 25, 0, 5, 0);
    assertLocalDate(msgs24h[1].date, 2026, 3, 25, 19, 42, 0);
  });

  it('parses iPhone 12h and 24h formats with directional marks and narrow spaces', () => {
    const rawIos12h =
      '\u200e[25/03/2026, 9:05:09\u202fAM] Rafi: Good morning\n' +
      '\u200f[25/03/2026, 11:59:59\u202fPM] Farah: Good night\u200e';

    const msgs12h = parseWhatsAppChat(rawIos12h);
    assert.equal(msgs12h.length, 2);
    assert.equal(msgs12h[0].sender, 'Rafi');
    assert.equal(msgs12h[0].text, 'Good morning');
    assertLocalDate(msgs12h[0].date, 2026, 3, 25, 9, 5, 9);

    assert.equal(msgs12h[1].sender, 'Farah');
    assertLocalDate(msgs12h[1].date, 2026, 3, 25, 23, 59, 59);

    const rawIos24h =
      '\u200e[25/03/26, 04:15:30] Sajid: Early 24h iOS\n' +
      '[25/03/26, 21:00:00] Mitu: Dinner time';
    const msgs24h = parseWhatsAppChat(rawIos24h);
    assert.equal(msgs24h.length, 2);
    assertLocalDate(msgs24h[0].date, 2026, 3, 25, 4, 15, 30);
    assertLocalDate(msgs24h[1].date, 2026, 3, 25, 21, 0, 0);
  });

  it('disambiguates DD/MM vs MM/DD via >12 values and chronological monotonicity', () => {
    // Explicit > 12 in first position -> DD/MM
    const ddMmExplicit = parseWhatsAppChat(
      '05/04/2026, 10:00 - Rafi: Ambiguous line\n' +
        '21/04/2026, 10:05 - Tania: Day > 12'
    );
    assert.equal(ddMmExplicit.length, 2);
    assertLocalDate(ddMmExplicit[0].date, 2026, 4, 5, 10, 0);
    assertLocalDate(ddMmExplicit[1].date, 2026, 4, 21, 10, 5);

    // Explicit > 12 in second position -> MM/DD
    const mmDdExplicit = parseWhatsAppChat(
      '04/05/26, 10:00 AM - Rafi: Ambiguous line\n' +
        '04/21/26, 10:05 AM - Tania: Second part > 12'
    );
    assert.equal(mmDdExplicit.length, 2);
    assertLocalDate(mmDdExplicit[0].date, 2026, 4, 5, 10, 0);
    assertLocalDate(mmDdExplicit[1].date, 2026, 4, 21, 10, 5);

    // All parts <= 12: MM/DD is strictly monotonic while DD/MM jumps backward (Dec 1 -> Jan 2)
    const mmDdMonotonic = parseWhatsAppChat(
      '01/10/2026, 09:00 - Rafi: Jan 10\n' +
        '01/11/2026, 09:00 - Tania: Jan 11\n' +
        '01/12/2026, 09:00 - Nabil: Jan 12\n' +
        '02/01/2026, 09:00 - Mitu: Feb 1\n' +
        '02/02/2026, 09:00 - Sajid: Feb 2'
    );
    assert.equal(mmDdMonotonic.length, 5);
    assertLocalDate(mmDdMonotonic[0].date, 2026, 1, 10, 9, 0);
    assertLocalDate(mmDdMonotonic[3].date, 2026, 2, 1, 9, 0);

    // All parts <= 12: DD/MM is strictly monotonic while MM/DD jumps backward
    const ddMmMonotonic = parseWhatsAppChat(
      '10/01/2026, 09:00 - Rafi: Jan 10\n' +
        '11/01/2026, 09:00 - Tania: Jan 11\n' +
        '12/01/2026, 09:00 - Nabil: Jan 12\n' +
        '01/02/2026, 09:00 - Mitu: Feb 1\n' +
        '02/02/2026, 09:00 - Sajid: Feb 2'
    );
    assert.equal(ddMmMonotonic.length, 5);
    assertLocalDate(ddMmMonotonic[0].date, 2026, 1, 10, 9, 0);
    assertLocalDate(ddMmMonotonic[3].date, 2026, 2, 1, 9, 0);
  });

  it('handles multi-line continuations, empty header body, and resets after system/media lines', () => {
    const raw =
      '15/05/2026, 10:00 - Rafi: First line\n' +
      'Second line of Rafi\n' +
      'Third line of Rafi\n' +
      '15/05/2026, 10:02 - Tania: \n' +
      'Body starts on next line\n' +
      '15/05/2026, 10:03 - Nabil added Sajid\n' +
      'Orphan continuation after system line must not attach\n' +
      '15/05/2026, 10:04 - Mitu: <Media omitted>\n' +
      'Orphan continuation after media must not attach\n' +
      '15/05/2026, 10:05 - Farah: Final message';

    const msgs = parseWhatsAppChat(raw);
    assert.equal(msgs.length, 4);
    assert.equal(msgs[0].sender, 'Rafi');
    assert.equal(msgs[0].text, 'First line\nSecond line of Rafi\nThird line of Rafi');

    assert.equal(msgs[1].sender, 'Tania');
    assert.equal(msgs[1].text.trim(), 'Body starts on next line');

    assert.equal(msgs[2].sender, 'Mitu');
    assert.equal(msgs[2].isMedia, true);

    assert.equal(msgs[3].sender, 'Farah');
    assert.equal(msgs[3].text, 'Final message');
  });

  it('filters system notices accurately without false-positively dropping normal user messages', () => {
    const raw = [
      '15/05/2026, 09:00 - Messages and calls are end-to-end encrypted. No one outside of this chat, not even WhatsApp, can read or listen to them.',
      '15/05/2026, 09:01 - Rafi added Tania',
      '15/05/2026, 09:02 - You removed Nabil',
      '15/05/2026, 09:03 - Nabil left',
      '15/05/2026, 09:04 - Rafi changed the subject from "Old: Chat" to "New: Adda"',
      '15/05/2026, 09:05 - Rafi created group "Squad: 2026"',
      '15/05/2026, 09:06 - Tania is now an admin',
      "15/05/2026, 09:07 - Rafi's security code changed. Tap for more info.",
      '15/05/2026, 09:08 - Mitu changed their phone number to a new number.',
      '[15/05/2026, 09:09:00] Squad Adda: Messages and calls are end-to-end encrypted.',
      '[15/05/2026, 09:10:00] Squad Adda: Rafi added Farah',
      '15/05/2026, 09:11 - This message was deleted',
      '15/05/2026, 09:12 - Rafi: You deleted this message',
      '15/05/2026, 09:13 - Tania: Missed voice call',
      '15/05/2026, 09:14 - Header without colon separator',
      // Legitimate user messages that contain system-like verbs
      '15/05/2026, 09:20 - Rafi: I left early because of rain',
      '15/05/2026, 09:21 - Tania: added the notes to the drive',
      '15/05/2026, 09:22 - Nabil: created group study doc for tomorrow',
      '15/05/2026, 09:23 - Farah: changed the subject during dinner lol',
    ].join('\n');

    const msgs = parseWhatsAppChat(raw);
    assert.deepEqual(
      msgs.map((m) => ({ sender: m.sender, text: m.text })),
      [
        { sender: 'Rafi', text: 'I left early because of rain' },
        { sender: 'Tania', text: 'added the notes to the drive' },
        { sender: 'Nabil', text: 'created group study doc for tomorrow' },
        { sender: 'Farah', text: 'changed the subject during dinner lol' },
      ]
    );
  });

  it('flags Android <Media omitted> and iPhone media equivalents as isMedia: true', () => {
    const mediaMarkers = [
      '<Media omitted>',
      '\u200eimage omitted',
      '\u200evideo omitted',
      'audio omitted',
      'sticker omitted',
      'GIF omitted',
      'document omitted',
      'contact card omitted',
      '<attached: 00000012-PHOTO-2026-05-15.jpg>',
    ];

    const lines = mediaMarkers.map(
      (marker, idx) => `[15/05/2026, 12:${String(idx).padStart(2, '0')}:00] Rafi: ${marker}`
    );
    lines.push('[15/05/2026, 12:30:00] Tania: Sending image omitted joke in text');

    const msgs = parseWhatsAppChat(lines.join('\n'));
    assert.equal(msgs.length, mediaMarkers.length + 1);
    for (let i = 0; i < mediaMarkers.length; i++) {
      assert.equal(msgs[i].isMedia, true, `expected isMedia=true for "${mediaMarkers[i]}"`);
    }
    assert.equal(msgs[mediaMarkers.length].isMedia, false);
  });

  it('rejects invalid calendar dates and out-of-range times without rollover', () => {
    const raw = [
      '31/02/2026, 10:00 - Rafi: Impossible Feb 31',
      '29/02/2025, 10:00 - Rafi: Non-leap year Feb 29',
      '00/05/2026, 10:00 - Rafi: Day 0',
      '15/13/2026, 10:00 - Rafi: Month 13',
      '15/05/2026, 25:00 - Rafi: Hour 25',
      '15/05/2026, 10:65 - Rafi: Minute 65',
      '15/05/2026, 13:00 PM - Rafi: Invalid 12h hour 13',
      '29/02/2024, 14:30 - Tania: Valid leap day',
    ].join('\n');

    const msgs = parseWhatsAppChat(raw);
    assert.equal(msgs.length, 1);
    assert.equal(msgs[0].sender, 'Tania');
    assert.equal(msgs[0].text, 'Valid leap day');
    assertLocalDate(msgs[0].date, 2024, 2, 29, 14, 30);
  });

  it('preserves Android actor+verb message bodies and sender names ending in system verbs', () => {
    const raw = [
      '25/03/2026, 10:00 - Rafi: You added too much sugar in the tea',
      '25/03/2026, 10:01 - Rafi: Tania left',
      '25/03/2026, 10:02 - Rafi: Sajid removed the old link',
      '25/03/2026, 10:03 - Rafi: Nabil is now an admin',
      '25/03/2026, 10:04 - Rafi: You pinned a message',
      '25/03/2026, 10:05 - Tania left: I am back now',
      '25/03/2026, 10:06 - Rafi added: Check this out',
      '[25/03/2026, 10:07:00] Nabil removed: Still here',
    ].join('\n');

    const msgs = parseWhatsAppChat(raw);
    assert.deepEqual(
      msgs.map((m) => ({ sender: m.sender, text: m.text })),
      [
        { sender: 'Rafi', text: 'You added too much sugar in the tea' },
        { sender: 'Rafi', text: 'Tania left' },
        { sender: 'Rafi', text: 'Sajid removed the old link' },
        { sender: 'Rafi', text: 'Nabil is now an admin' },
        { sender: 'Rafi', text: 'You pinned a message' },
        { sender: 'Tania left', text: 'I am back now' },
        { sender: 'Rafi added', text: 'Check this out' },
        { sender: 'Nabil removed', text: 'Still here' },
      ]
    );
  });
});
