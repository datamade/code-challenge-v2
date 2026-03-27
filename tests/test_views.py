import pytest
from datetime import date

from django.shortcuts import reverse
from rest_framework.test import APIClient

from map.models import CommunityArea, RestaurantPermit


@pytest.mark.django_db
def test_map_data_view():
    # Create some test community areas
    area1 = CommunityArea.objects.create(name="Beverly", area_id="1")
    area2 = CommunityArea.objects.create(name="Lincoln Park", area_id="2")

    # Test permits for Beverly
    RestaurantPermit.objects.create(
        community_area_id=area1.area_id, issue_date=date(2021, 1, 15)
    )
    RestaurantPermit.objects.create(
        community_area_id=area1.area_id, issue_date=date(2021, 2, 20)
    )

    # Test permits for Lincoln Park
    RestaurantPermit.objects.create(
        community_area_id=area2.area_id, issue_date=date(2021, 3, 10)
    )
    RestaurantPermit.objects.create(
        community_area_id=area2.area_id, issue_date=date(2021, 2, 14)
    )
    RestaurantPermit.objects.create(
        community_area_id=area2.area_id, issue_date=date(2021, 6, 22)
    )

    RestaurantPermit.objects.create(
        community_area_id=area2.area_id, issue_date=date(2022, 6, 23)
    )

    # Query the map data endpoint
    client = APIClient()
    response = client.get(reverse("map_data", query={"year": 2021}))
    #make sure the year selection is working!!
    response2 = client.get(reverse("map_data", query={"year": 2022}))

    assert response.data == [{'name': 'Beverly', 'area_id': 1, 'num_permits': 2}, {'name': 'Lincoln Park', 'area_id': 2, 'num_permits': 3}]
    assert response2.data == [{'name': 'Beverly', 'area_id': 1, 'num_permits': 0},
                             {'name': 'Lincoln Park', 'area_id': 2, 'num_permits': 1}]
