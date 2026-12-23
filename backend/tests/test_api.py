from fastapi.testclient import TestClient
from app.main import app

client=TestClient(app)

def test_root():
    response=client.get('/')
    assert response.status_code==200
    assert response.json()['mode']=='fictional demo'

def test_missing_information_is_unresolved():
    response=client.post('/api/regulatory/evaluate',json={'business_name':'','owner_name':''})
    assert response.status_code==200
    assert response.json()['status']=='UNRESOLVED'

def test_demo_scenarios():
    response=client.get('/api/demo/scenarios')
    assert len(response.json())==5

def test_mock_application_has_disclaimer():
    response=client.post('/api/applications/mock',json={'business_id':'BUS-DEMO'})
    assert 'NOT SUBMITTED' in response.json()['banner']
