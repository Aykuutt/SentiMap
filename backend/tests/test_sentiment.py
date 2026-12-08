"""Duygu analizi regresyon testleri.  Çalıştırma (backend klasöründe): python -m unittest tests.test_sentiment"""
import os
import sys
import unittest

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.services.sentiment import analyze_text, aspect_scores, sentiment_terms  # noqa: E402


class AnalyzeTextTests(unittest.TestCase):
    def label(self, text):
        return analyze_text(text)[1]

    def test_substrings_no_longer_count(self):
        # Eski sürümde "taze" içindeki "az", "kadar" içindeki "dar" olumsuz sayılıyordu
        self.assertEqual(analyze_text('Ürünler çok taze ve lezzetli'), (100, 'positive'))
        self.assertEqual(self.label('Bu kadar güzel bir yer görmedim'), 'positive')
        self.assertEqual(self.label('Yerimiz geçti, mekan normal'), 'neutral')

    def test_negation_flips_polarity(self):
        self.assertEqual(self.label('Hiç iyi değil, lezzetli değildi'), 'negative')
        self.assertEqual(self.label('Not good at all, food was cold'), 'negative')

    def test_phrases(self):
        self.assertEqual(self.label('Yemekler lezzetsizdi, tavsiye etmiyorum'), 'negative')
        self.assertEqual(self.label('Çalışanlar güler yüzlü, fiyatlar uygun'), 'positive')
        self.assertEqual(self.label('Sipariş geç geldi'), 'negative')

    def test_short_stems_need_whole_word(self):
        self.assertEqual(self.label('Porsiyon az, mekan dar'), 'negative')
        self.assertEqual(self.label('Mekan hazır ve ferah'), 'positive')

    def test_turkish_casing(self):
        self.assertEqual(self.label('İLGİSİZ personel, KÖTÜ deneyim'), 'negative')

    def test_mixed_is_neutral(self):
        self.assertEqual(self.label('Kahve iyiydi ama servis yavaştı'), 'neutral')

    def test_empty(self):
        self.assertEqual(analyze_text(''), (50, 'neutral'))

    def test_positive_emoji_only_reviews(self):
        self.assertEqual(analyze_text('☕😍🔥🔥'), (100, 'positive'))
        self.assertEqual(analyze_text('❤️👏'), (100, 'positive'))
        self.assertEqual(self.label('👍🏽✨'), 'positive')

    def test_negative_emoji_only_reviews(self):
        self.assertEqual(analyze_text('😡👎'), (0, 'negative'))
        self.assertEqual(self.label('🤮💔'), 'negative')
        self.assertEqual(self.label('☹️'), 'negative')

    def test_neutral_and_mixed_emojis(self):
        self.assertEqual(analyze_text('☕🍰'), (50, 'neutral'))
        self.assertEqual(analyze_text('😍😡'), (50, 'neutral'))

    def test_text_combined_with_emojis(self):
        self.assertEqual(self.label('Kahve ☕😍'), 'positive')
        self.assertEqual(self.label('Servis 😡'), 'negative')


class SentimentTermsTests(unittest.TestCase):
    def test_terms_are_stemmed_and_negated(self):
        terms = sentiment_terms('Tatlılar lezzetliydi ama çay iyi değil')
        self.assertIn(('lezzetli', 1), terms)
        self.assertIn(('iyi değil', -1), terms)

    def test_emojis_do_not_pollute_text_terms(self):
        self.assertEqual(sentiment_terms('☕😍🔥🔥'), [])


class AspectTests(unittest.TestCase):
    def test_clause_split_assigns_each_aspect_its_own_polarity(self):
        result = {a['key']: a for a in aspect_scores(['Kahve lezzetliydi ama garson kabaydı'])}
        self.assertEqual((result['lezzet']['positive'], result['lezzet']['negative']), (1, 0))
        self.assertEqual((result['servis']['positive'], result['servis']['negative']), (0, 1))

    def test_aspect_uses_emoji_polarity(self):
        result = {a['key']: a for a in aspect_scores(['Kahve 😍 ama servis 😡'])}
        self.assertEqual((result['lezzet']['positive'], result['lezzet']['negative']), (1, 0))
        self.assertEqual((result['servis']['positive'], result['servis']['negative']), (0, 1))

    def test_scores_and_ordering(self):
        result = aspect_scores(['Servis yavaş.', 'Servis çok yavaştı.', 'Mekan ferah.'])
        self.assertEqual(result[0]['key'], 'servis')
        self.assertEqual(result[0]['score'], 0.0)
        ortam = next(a for a in result if a['key'] == 'ortam')
        self.assertEqual(ortam['score'], 10.0)

    def test_unrated_mention_has_no_score(self):
        result = aspect_scores(['Menüye baktık.'])
        self.assertIsNone(result[0]['score'])


if __name__ == '__main__':
    unittest.main()
