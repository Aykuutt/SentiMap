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


if __name__ == '__main__':
    unittest.main()
