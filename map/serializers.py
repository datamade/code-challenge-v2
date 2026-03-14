from rest_framework import serializers
from map.models import CommunityArea, RestaurantPermit

class CommunityAreaSerializer(serializers.ModelSerializer):
    class Meta:
        model = CommunityArea
        fields = ["name", "num_permits"]

    num_permits = serializers.SerializerMethodField()

    def get_num_permits(self, obj):
        year = self.context.get("year")

        locations = RestaurantPermit.objects.filter(community_area_id=obj.area_id)

        permits_year = locations.filter(issue_date__year=year)

        return permits_year.count()
