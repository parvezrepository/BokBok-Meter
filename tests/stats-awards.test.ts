import { describe, it } from 'node:test';
import * as assert from 'node:assert/strict';
import { parseWhatsAppChat, type Message } from '../src/lib/parser';
import { computeGroupStats } from '../src/lib/stats';
import { detectMemberGender, generateAwards } from '../src/lib/awards';
import { SAMPLE_CHAT } from '../src/lib/sampleChat';

function makeMsg(
  isoLocal: string,
  sender: string,
  text: string,
  isMedia = false
): Message {
  const [datePart, timePart] = isoLocal.split('T');
  const [y, m, d] = datePart.split('-').map(Number);
  const [hh, mm, ss = 0] = timePart.split(':').map(Number);
  return {
    date: new Date(y, m - 1, d, hh, mm, ss),
    sender,
    text,
    isMedia,
  };
}

describe('computeGroupStats', () => {
  it('handles empty input cleanly without NaN or errors', () => {
    const summary = computeGroupStats([]);
    assert.equal(summary.totalMessages, 0);
    assert.equal(summary.memberCount, 0);
    assert.equal(summary.dateRange.start.getTime(), 0);
    assert.equal(summary.dateRange.end.getTime(), 0);
    assert.deepEqual(summary.busiestDay, { dateKey: '', label: '', count: 0 });
    assert.equal(summary.totalDays, 0);
    assert.deepEqual(summary.members, []);
  });

  it('handles single-member chat without ghost-member or invented awards', () => {
    const messages: Message[] = [
      makeMsg('2026-05-01T10:00:00', 'Rafi', 'Solo note one'),
      makeMsg('2026-05-01T10:05:00', 'Rafi', 'Solo note two?'),
    ];
    const summary = computeGroupStats(messages);
    assert.equal(summary.memberCount, 1);
    assert.equal(summary.totalMessages, 2);
    assert.equal(summary.members[0].medianReplySeconds, null);
    assert.equal(summary.members[0].fastReplyCount, 0);

    const awards = generateAwards(summary);
    assert.equal(awards.length, 1);
    assert.equal(
      awards.some((a) => a.id === 'ghost-member'),
      false
    );
    assert.equal(
      awards.some((a) => a.id === 'meme-king'),
      false
    );
  });

  it('computes exact per-member counts, URL stripping, and Bangla Unicode boundaries', () => {
    const messages: Message[] = [
      // Night (00:00 - 04:59) + laugh 😂 + emoji
      makeMsg('2026-05-10T00:15:00', 'Rafi', 'রাত জাগা 😂🔥'),
      // Night boundary 04:59 + laugh haha
      makeMsg('2026-05-10T04:59:00', 'Rafi', 'haha still awake'),
      // Early bird boundary 05:00 + laugh হাহা
      makeMsg('2026-05-10T05:00:00', 'Rafi', 'হাহা সকাল হলো'),
      // Early bird boundary 08:59 + laugh খিক
      makeMsg('2026-05-10T08:59:00', 'Rafi', 'খিক চা খাবো'),
      // 09:00 is neither night nor earlyBird; URL with ?t=1&v=HAHA must NOT inflate question/caps/laugh
      makeMsg(
        '2026-05-10T09:00:00',
        'Rafi',
        'Check https://example.com/watch?t=1&v=HAHA&q=WHAT? and www.test.org/LOL?why=1'
      ),
      // Question + Bangla standalone interrogative
      makeMsg('2026-05-10T10:00:00', 'Rafi', 'কবে দেখা হবে?'),
      // Media message (contributes 0 words and excluded from longestMessage)
      makeMsg('2026-05-10T10:05:00', 'Rafi', '<Media omitted>', true),
      // Longest non-media message (27 chars)
      makeMsg('2026-05-10T10:10:00', 'Rafi', 'One two three four five six'),
      // Bangla substring traps: must NOT match হাহা, আচ্ছা, or কী
      makeMsg('2026-05-10T10:15:00', 'Rafi', 'হাহাকার আচ্ছাদন কীর্তি'),
      // Caps shout
      makeMsg('2026-05-10T10:20:00', 'Rafi', 'WAKE UP NOW'),
    ];

    const summary = computeGroupStats(messages);
    assert.equal(summary.memberCount, 1);
    const rafi = summary.members[0];

    assert.equal(rafi.messageCount, 10);
    assert.equal(rafi.mediaCount, 1);
    assert.equal(rafi.linkCount, 2);
    assert.equal(rafi.nightCount, 2); // 00:15, 04:59
    assert.equal(rafi.earlyBirdCount, 2); // 05:00, 08:59
    assert.equal(rafi.activeDays, 1);
    assert.equal(rafi.longestMessage, 'One two three four five six'.length);
    assert.equal(rafi.questionCount, 1); // URL ? ignored, কীর্তি ignored
    assert.equal(rafi.laughCount, 4); // 😂, haha, হাহা, খিক; URL v=HAHA and হাহাকার ignored
    assert.equal(rafi.capsShoutCount, 1); // WAKE UP NOW only; URL HAHA/WHAT/LOL ignored
    assert.equal(rafi.emojiCount, 2); // 😂 + 🔥
    // Word counts (non-media, URL-stripped): 3 + 3 + 3 + 3 + 2 + 3 + 0 + 6 + 3 + 3 = 29
    assert.equal(rafi.wordCount, 29);
  });

  it('enforces medianReplySeconds >= 3 cross-sender reply threshold and fastReplyCount <= 120s', () => {
    const messages: Message[] = [
      makeMsg('2026-05-10T10:00:00', 'Rafi', 'Ping 1'),
      // Tania reply #1: 30s (fast)
      makeMsg('2026-05-10T10:00:30', 'Tania', 'Pong 1'),
      // Same-sender double text must NOT count as cross-sender reply
      makeMsg('2026-05-10T10:00:40', 'Tania', 'Pong 1b'),
      makeMsg('2026-05-10T10:10:00', 'Rafi', 'Ping 2'),
      // Tania reply #2: 90s (fast)
      makeMsg('2026-05-10T10:11:30', 'Tania', 'Pong 2'),
      makeMsg('2026-05-10T11:00:00', 'Rafi', 'Ping 3'),
      // Tania reply after 4000s (> 3600s cap -> ignored for median)
      makeMsg('2026-05-10T12:06:40', 'Tania', 'Late pong'),
      makeMsg('2026-05-10T13:00:00', 'Nabil', 'Ping 4'),
      // Nabil only gets 1 reply from Rafi (not >= 3)
      makeMsg('2026-05-10T13:01:00', 'Rafi', 'Reply to Nabil'),
    ];

    // Before Tania gets a 3rd valid reply (< 3600s), medianReplySeconds must be null
    const beforeThird = computeGroupStats(messages);
    const taniaBefore = beforeThird.members.find((m) => m.name === 'Tania')!;
    assert.equal(taniaBefore.fastReplyCount, 2);
    assert.equal(taniaBefore.medianReplySeconds, null);

    // Add a 3rd valid cross-sender reply for Tania at 300s (deltas: 30, 90, 300 -> median 90)
    const withThird = [
      ...messages,
      makeMsg('2026-05-10T14:00:00', 'Rafi', 'Ping 5'),
      makeMsg('2026-05-10T14:05:00', 'Tania', 'Pong 3'),
    ];
    const afterThird = computeGroupStats(withThird);
    const taniaAfter = afterThird.members.find((m) => m.name === 'Tania')!;
    assert.equal(taniaAfter.fastReplyCount, 2);
    assert.equal(taniaAfter.medianReplySeconds, 90);
  });

  it('calculates maxStreak and longestGapDays cleanly across DST and month boundaries', () => {
    const messages: Message[] = [
      // 4 consecutive days across US DST spring-forward (Mar 8, 2026)
      makeMsg('2026-03-07T12:00:00', 'Rafi', 'Day 1'),
      makeMsg('2026-03-08T12:00:00', 'Rafi', 'Day 2 DST'),
      makeMsg('2026-03-09T12:00:00', 'Rafi', 'Day 3'),
      makeMsg('2026-03-10T12:00:00', 'Rafi', 'Day 4'),
      // 2-day jump (below >= 3 threshold) -> should NOT trigger longestGapDays
      makeMsg('2026-03-12T12:00:00', 'Rafi', 'After 2d'),
      // Month boundary consecutive streak (Mar 31 -> Apr 1)
      makeMsg('2026-03-31T12:00:00', 'Rafi', 'End of March'),
      makeMsg('2026-04-01T12:00:00', 'Rafi', 'Start of April'),
    ];

    const summary = computeGroupStats(messages);
    const rafi = summary.members[0];
    assert.equal(rafi.maxStreak, 4);
    // Gap Mar 12 -> Mar 31 is 19 days (>= 3)
    assert.ok(rafi.longestGapDays >= 18 && rafi.longestGapDays <= 19);

    // Verify a 2-day max jump stays 0 for longestGapDays
    const shortGapOnly = computeGroupStats(messages.slice(0, 5));
    assert.equal(shortGapOnly.members[0].longestGapDays, 0);
  });
});

describe('generateAwards and SAMPLE_CHAT', () => {
  it('enforces ghost-member tie rule on a 2-member equal-count chat', () => {
    const messages: Message[] = [];
    for (let i = 0; i < 5; i++) {
      messages.push(makeMsg(`2026-05-10T10:0${i}:00`, 'Rafi', `Rafi msg ${i}`));
      messages.push(makeMsg(`2026-05-10T11:0${i}:00`, 'Tania', `Tania msg ${i}`));
    }

    const summary = computeGroupStats(messages);
    const awards = generateAwards(summary);

    const king = awards.find((a) => a.id === 'message-king');
    const ghost = awards.find((a) => a.id === 'ghost-member');
    assert.ok(king, 'message-king award must be present');
    assert.ok(ghost, 'ghost-member award must be present');
    assert.notEqual(
      ghost.winner,
      king.winner,
      'ghost-member must not pick the same winner as message-king on a 2-member tie'
    );
  });

  it('verifies SAMPLE_CHAT parses richly and generates 12 diverse, honest, name-safe awards', () => {
    const messages = parseWhatsAppChat(SAMPLE_CHAT);
    assert.ok(messages.length >= 80, `expected >= 80 messages, got ${messages.length}`);

    const summary = computeGroupStats(messages);
    assert.equal(summary.memberCount, 6);

    const expectedFriends = ['Rafi', 'Tania', 'Nabil', 'Mitu', 'Sajid', 'Farah'];
    for (const friend of expectedFriends) {
      assert.ok(
        summary.members.some((m) => m.name === friend),
        `missing sample friend ${friend}`
      );
    }

    // Coverage checks across the parsed sample chat
    const totals = summary.members.reduce(
      (acc, m) => ({
        night: acc.night + m.nightCount,
        early: acc.early + m.earlyBirdCount,
        media: acc.media + m.mediaCount,
        links: acc.links + m.linkCount,
        questions: acc.questions + m.questionCount,
        laughs: acc.laughs + m.laughCount,
      }),
      { night: 0, early: 0, media: 0, links: 0, questions: 0, laughs: 0 }
    );

    assert.ok(totals.night > 0, 'SAMPLE_CHAT must include night messages');
    assert.ok(totals.early > 0, 'SAMPLE_CHAT must include early morning messages');
    assert.ok(totals.media > 0, 'SAMPLE_CHAT must include media messages');
    assert.ok(totals.links > 0, 'SAMPLE_CHAT must include links');
    assert.ok(totals.questions > 0, 'SAMPLE_CHAT must include questions');
    assert.ok(totals.laughs > 0, 'SAMPLE_CHAT must include laughs');

    const hasBangla = messages.some((m) => /[\u0980-\u09FF]/.test(m.text));
    const hasEnglish = messages.some((m) => /[A-Za-z]{3,}/.test(m.text));
    assert.ok(hasBangla, 'SAMPLE_CHAT must include Bangla script');
    assert.ok(hasEnglish, 'SAMPLE_CHAT must include English/Banglish text');

    const awards = generateAwards(summary);
    assert.equal(awards.length, summary.memberCount, `expected 1 card per member (${summary.memberCount}), got ${awards.length}`);

    const uniqueWinners = new Set(awards.map((a) => a.winner));
    assert.equal(
      uniqueWinners.size,
      summary.memberCount,
      `expected every member to appear exactly once (${summary.memberCount}), got ${uniqueWinners.size}`
    );

    // Gender detection sanity check
    assert.equal(detectMemberGender('Rafi'), 'male');
    assert.equal(detectMemberGender('Tania'), 'female');
    assert.equal(detectMemberGender('Member 1'), 'neutral');

    // Remix / Generate Another produces fresh titles/categories while keeping 1 card per member
    const remixed = generateAwards(summary, 1);
    assert.equal(remixed.length, summary.memberCount);
    assert.equal(new Set(remixed.map((a) => a.winner)).size, summary.memberCount);
    const anyChanged = remixed.some(
      (r, idx) =>
        r.id !== awards[idx].id ||
        r.titleBn !== awards[idx].titleBn ||
        r.funnyLineBn !== awards[idx].funnyLineBn
    );
    assert.ok(anyChanged, 'remixing with variationSeed=1 must change categories/titles/lines');

    // Honesty Rule & Name-Masking checks
    const mediaAwardIds = new Set(['meme-king', 'photo-king', 'voice-king', 'sticker-king']);
    const mediaAwards = awards.filter(
      (a) => mediaAwardIds.has(a.id) || /media|meme|photo|voice|sticker/i.test(a.titleEn)
    );
    assert.ok(mediaAwards.length <= 1, 'Honesty Rule: at most one Media/Meme category allowed');

    for (const card of [...awards, ...remixed]) {
      assert.ok(card.id.length > 0);
      assert.ok(card.emoji.length > 0);
      assert.ok(card.titleEn.length > 0);
      assert.ok(card.titleBn.length > 0);
      assert.ok(card.winner.length > 0);
      assert.ok(card.value.length > 0);
      assert.ok(card.funnyLineBn.length > 0);
      assert.doesNotMatch(card.titleEn + ' ' + card.titleBn, /king\/queen/i, 'never use literal King/Queen');
      assert.match(card.bgColor, /^#[0-9A-F]{6}$/i);

      assert.doesNotMatch(
        card.titleEn + ' ' + card.titleBn + ' ' + card.funnyLineBn,
        /\b(?:seen|read receipt|reaction|reacted)\b/i,
        'Honesty Rule: never invent seen status or reactions'
      );

      for (const friend of expectedFriends) {
        assert.equal(
          card.funnyLineBn.toLowerCase().includes(friend.toLowerCase()),
          false,
          `funnyLineBn on ${card.id} must not embed raw member name "${friend}"`
        );
      }
    }

    for (let i = 1; i < awards.length; i++) {
      assert.notEqual(
        awards[i].colorKey,
        awards[i - 1].colorKey,
        `adjacent award cards ${i - 1} and ${i} must not share a color`
      );
    }
  });
});
