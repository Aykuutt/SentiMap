"""GezginAsistan plan servisi testleri (Gemini anahtarı olmadan)."""
import os
import sys
import unittest
from unittest import mock

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.services import travel_planner  # noqa: E402


class TravelPlannerTests(unittest.TestCase):
    def setUp(self):
        self._key = os.environ.pop('GEMINI_API_KEY', None)

    def tearDown(self):
        if self._key is not None:
            os.environ['GEMINI_API_KEY'] = self._key

    def test_sample_plan_is_marked_and_centered_on_city(self):
        plan = travel_planner.generate_plan({'city_name': 'Ankara', 'city_lat': 39.93, 'city_lng': 32.85})
        self.assertEqual(plan['source'], 'sample')
        self.assertEqual(len(plan['route_options']), 3)
        first = plan['route_options'][0]['itinerary'][0]
        self.assertAlmostEqual(first['latitude'], 39.93, places=2)
        self.assertIn('GEMINI_API_KEY', plan['assistant_message'])

    def test_refine_without_key_keeps_plan(self):
        current = {'city_name': 'İzmir', 'route_options': [{'option_id': 1, 'itinerary': []}], 'source': 'sample'}
        plan = travel_planner.generate_plan({'city_name': 'İzmir'}, message='daha ucuz', current_plan=current)
        self.assertEqual(plan['route_options'], current['route_options'])
        self.assertIn('Gemini', plan['assistant_message'])

    def test_normalize_drops_bad_coordinates_and_renumbers(self):
        raw = {'route_options': [{'option_name': 'A', 'itinerary': [
            {'name': 'X', 'latitude': 'abc', 'longitude': 28.9},
            {'description': 'adsız durak atlanır'},
            {'name': 'Y', 'latitude': 41.0, 'longitude': 28.9, 'transit_lines': 'M2'},
        ]}]}
        plan = travel_planner.normalize_plan(raw, 'İstanbul')
        stops = plan['route_options'][0]['itinerary']
        self.assertEqual([s['step'] for s in stops], [1, 2])
        self.assertIsNone(stops[0]['latitude'])
        self.assertEqual(stops[1]['transit_lines'], ['M2'])


    def test_uses_gemini_when_key_present(self):
        fake = {'city_name': 'Mardin', 'assistant_chat_response': 'Hazır!', 'route_options': [
            {'option_id': 1, 'option_name': 'Taş evler', 'itinerary': [{'name': 'Zinciriye Medresesi', 'latitude': 37.31, 'longitude': 40.73}]}
        ]}
        with mock.patch.dict(os.environ, {'GEMINI_API_KEY': 'k', 'GEMINI_MODEL': 'test-model'}),                 mock.patch('app.services.ai_client.generate_json', return_value=fake) as gen:
            plan = travel_planner.generate_plan({'city_name': 'Mardin'})
        self.assertEqual(plan['source'], 'gemini')
        self.assertEqual(plan['assistant_message'], 'Hazır!')
        self.assertIn('Mardin', gen.call_args.args[0])

    def test_falls_back_to_sample_when_gemini_fails(self):
        from app.services import ai_client
        with mock.patch.dict(os.environ, {'GEMINI_API_KEY': 'k'}),                 mock.patch('app.services.ai_client.generate_json', side_effect=ai_client.AIError('kota')):
            plan = travel_planner.generate_plan({'city_name': 'Bursa'})
        self.assertEqual(plan['source'], 'sample')



class ModelPickTests(unittest.TestCase):
    def test_picks_newest_plain_flash(self):
        from app.services.ai_client import pick_latest_flash
        names = ['models/gemini-2.5-flash', 'models/gemini-3.8-flash', 'models/gemini-3.5-flash-lite',
                 'models/gemini-3.1-flash-image', 'models/gemini-2.5-pro', 'models/gemini-3.10-flash-preview']
        self.assertEqual(pick_latest_flash(names), 'gemini-3.8-flash')
        self.assertIsNone(pick_latest_flash(['models/gemini-2.5-pro']))
        self.assertEqual(pick_latest_flash(['models/gemini-3.9-flash', 'models/gemini-3.10-flash']), 'gemini-3.10-flash')

    def test_candidates_are_newest_flash_then_lites(self):
        from app.services import ai_client
        names = ['models/gemini-3.8-flash', 'models/gemini-3.7-flash', 'models/gemini-3.5-flash-lite',
                 'models/gemini-3.1-flash-lite', 'models/gemini-2.0-flash-lite', 'models/gemini-3.1-flash-image']
        fake = mock.Mock()
        fake.models.list.return_value = [mock.Mock(name=n, supported_actions=['generateContent']) for n in names]
        for m, n in zip(fake.models.list.return_value, names):
            m.name = n
        with mock.patch.dict(os.environ, {'GEMINI_API_KEY': 'k'}), mock.patch.object(ai_client, '_get_client', return_value=fake),                 mock.patch.object(ai_client, '_candidates', None):
            self.assertEqual(ai_client.candidate_models(), ['gemini-3.8-flash', 'gemini-3.5-flash-lite', 'gemini-3.1-flash-lite'])

    def test_falls_back_to_next_model_when_busy(self):
        from app.services import ai_client
        calls = []

        def call(model):
            calls.append(model)
            if model == 'gemini-3.8-flash':
                raise RuntimeError('503 UNAVAILABLE high demand')
            return 'tamam'

        with mock.patch.object(ai_client, 'candidate_models', return_value=['gemini-3.8-flash', 'gemini-3.7-flash']):
            self.assertEqual(ai_client._with_fallback(call), 'tamam')
        self.assertEqual(calls, ['gemini-3.8-flash', 'gemini-3.7-flash'])

    def test_non_retryable_error_stops(self):
        from app.services import ai_client
        with mock.patch.object(ai_client, 'candidate_models', return_value=['a', 'b']):
            with self.assertRaises(ai_client.AIError):
                ai_client._with_fallback(lambda m: (_ for _ in ()).throw(RuntimeError('400 INVALID_ARGUMENT')))


if __name__ == '__main__':
    unittest.main()
