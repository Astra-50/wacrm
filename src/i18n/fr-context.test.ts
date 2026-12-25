import { createTranslator } from 'next-intl';
import { format, formatDistance } from 'date-fns';
import { describe, expect, it } from 'vitest';
import messages from '../../messages/fr.json';
import { getDateLocale } from './date-locale';
import type { Translate } from '@/lib/i18n/translate';
import { presenceLabel } from '@/lib/presence';
import { buildHandoffSummary } from '@/lib/ai/handoff';
import { notificationText } from '@/lib/notifications/notification-text';

function translator(namespace: string): Translate {
  return createTranslator({
    locale: 'fr',
    messages,
    namespace: namespace as never,
    onError: (error) => {
      throw error;
    },
  }) as unknown as Translate;
}

describe('French messages in their UI context', () => {
  it('localizes theme names and mode labels', () => {
    const t = translator('Settings.appearance');
    expect(t('useMode', { mode: t('modes.light') })).toContain('clair');
    expect(t('useMode', { mode: t('modes.dark') })).toContain('sombre');
    expect(t('themes.cobalt.name')).toBe('Bleu cobalt');
  });

  it('formats dates and elapsed durations in French', () => {
    const locale = getDateLocale('fr');
    const start = new Date(2026, 9, 18, 12, 0);
    expect(format(start, 'PPP', { locale })).toBe('18 octobre 2026');
    expect(
      formatDistance(new Date(2026, 9, 18, 12, 5), start, { locale })
    ).toBe('5 minutes');
  });

  it('renders presence and its relative time in French', () => {
    const now = new Date('2026-10-18T12:00:00Z').getTime();
    const t = translator('Presence');
    expect(presenceLabel('online', null, now, t)).toBe(
      'En ligne, actif maintenant'
    );
    expect(presenceLabel('offline', '2026-10-18T10:00:00Z', now, t)).toBe(
      'Hors ligne, dernière activité il y a 2 heures'
    );
    expect(t('minutesAgo', { count: 1 })).toBe('il y a 1 minute');
  });

  it.each([
    [0, 'sans répondre'],
    [1, 'après 1 réponse'],
    [2, 'après 2 réponses'],
  ])(
    'renders a handoff after %i replies without exposing ICU syntax',
    (replyCount, phrase) => {
      const text = buildHandoffSummary(
        {
          replyCount: Number(replyCount),
          messages: [{ role: 'user', content: 'help {please}' }],
        },
        translator('Handoff')
      );
      expect(text).toBe(
        `🤖 L’agent IA a transmis la conversation ${phrase}. Dernier message du client : « help {please} »`
      );
      expect(text).not.toMatch(/other|plural|#/);
    }
  );

  it('localizes assignment notifications without changing stored content', () => {
    const original = {
      type: 'conversation_assigned' as const,
      title: 'New conversation assigned',
      body: 'Original English body',
    };
    const t = translator('Notifications');
    expect(
      notificationText(original, { actor: 'Ana', contact: 'Acme' }, t)
    ).toEqual({
      title: 'Nouvelle conversation attribuée',
      body: 'Ana vous a attribué une conversation avec Acme',
    });
    expect(notificationText(original, {}, t).body).toBe(
      'Quelqu’un vous a attribué une conversation avec un contact'
    );
    expect(original.body).toBe('Original English body');
  });

  it('uses the singular for zero, as French does', () => {
    const t = translator('Dashboard.overview.pipeline');
    expect(t('deals', { count: 0 })).toBe('0 affaire');
    expect(t('deals', { count: 2 })).toBe('2 affaires');
  });
});
