from django.db import models
from django.contrib.gis.db import models as gis_models


class CommunityArea(models.Model):
    name = models.CharField(max_length=32, null=False, blank=False)
    area_id = models.IntegerField(null=False, blank=False)

    def __str__(self):
        return self.name.title()


class RestaurantPermit(models.Model):
    permit_id = models.CharField(max_length=16, null=False, blank=False)
    permit_type = models.CharField(max_length=64, null=False, blank=False)
    application_start_date = models.DateField(null=True, blank=True)
    issue_date = models.DateField(null=False, blank=False)
    work_description = models.TextField(null=True, blank=True)
    street_number = models.CharField(max_length=16, null=False, blank=False)
    street_direction = models.CharField(max_length=8, null=False, blank=False)
    street_name = models.CharField(max_length=32, null=False, blank=False)
    location = gis_models.PointField(null=False, blank=False)
    community_area_id = models.CharField(max_length=2, null=False, blank=False)
