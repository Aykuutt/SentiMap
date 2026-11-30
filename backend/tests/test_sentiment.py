"""Duygu analizi regresyon testleri.  Çalıştırma (backend klasöründe): python -m unittest tests.test_sentiment"""
import os
import sys
import unittest

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.services.sentiment import analyze_text, sentiment_terms  # noqa: E402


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


class SentimentTermsTests(unittest.TestCase):
    def test_terms_are_stemmed_and_negated(self):
        terms = sentiment_terms('Tatlılar lezzetliydi ama çay iyi değil')
        self.assertIn(('lezzetli', 1), terms)
        self.assertIn(('iyi değil', -1), terms)


if __name__ == '__main__':
    unittest.main()
