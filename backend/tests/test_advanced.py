from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_what_if_recalculates_changed_activity():
    response = client.post('/api/advanced/what-if', json={
        'base_profile': {'activity_sector': 'Manufacturing', 'business_name': 'Fictional Works', 'owner_name': 'A. Kumar', 'business_type': 'Proprietorship', 'state': 'Andhra Pradesh', 'district': 'Guntur', 'commencement_date': '2024-04-12'},
        'changes': {'activity_sector': 'Trading'},
    })
    assert response.status_code == 200
    assert response.json()['changed_fields']['activity_sector']['before'] == 'Manufacturing'


def test_explanation_blocks_unsupported_claims():
    response = client.post('/api/advanced/explain', json={'business_name': '', 'owner_name': ''})
    assert response.status_code == 200
    assert response.json()['unsupported_claims_blocked'] is True


def test_all_demo_lab_scenarios_are_available():
    response = client.get('/api/demo/lab/scenarios')
    assert response.status_code == 200
    assert len(response.json()) == 12


def test_demo_lab_source_update_never_auto_adopts():
    response = client.post('/api/demo/lab/scenarios/source-update/run')
    assert response.status_code == 200
    assert 'pending human review' in response.json()['actual_output'].lower()


def test_analytics_contains_null_for_unmeasured_metrics():
    response = client.get('/api/analytics/summary')
    assert response.status_code == 200
    assert 'measured_events' in response.json()


def test_source_change_requires_human_review():
    response = client.post('/api/advanced/source-change', json={'source': 'Udyam official portal', 'new_version': '2026.12'})
    assert response.status_code == 200
    assert response.json()['status'] == 'Pending Human Review'
    assert response.json()['automatic_adoption'] is False
